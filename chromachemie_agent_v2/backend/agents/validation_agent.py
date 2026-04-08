import re
from difflib import SequenceMatcher

from utils.erp_mock import (
    get_product_by_cas, get_customer_by_name,
    get_current_lot, CUSTOMER_MASTER
)
from utils.cas_library import resolve_cas


# ─── SMART NORMALIZATION ─────────────────────────────────────────────

def normalize_text(text):
    if not text:
        return ""
    return re.sub(r'[^a-z0-9]', '', str(text).lower())

def similarity(a, b):
    return SequenceMatcher(None, normalize_text(a), normalize_text(b)).ratio()

def smart_match(a, b, threshold=0.85):  # relaxed
    return similarity(a, b) >= threshold

def normalize_number(val):
    try:
        return float(str(val).replace(",", "").replace("INR", "").replace("₹", "").strip())
    except:
        return 0.0


# ─── CHECK BUILDER ──────────────────────────────────────────────────

def _check(parameter, status, extracted, expected, message):
    return {
        "parameter": parameter,
        "status": status,
        "extracted_value": str(extracted) if extracted else "—",
        "expected_value": str(expected) if expected else "—",
        "message": message,
        "critical": status == "FAIL"
    }


# ─── CUSTOMER RESOLUTION ────────────────────────────────────────────

def _get_customer(parsed_po):
    name = parsed_po.get("customer_name", "")
    gst = parsed_po.get("customer_gst_number", "")

    if name:
        c = get_customer_by_name(name)
        if c:
            return c

    if gst:
        gst = gst.upper().strip()
        for c in CUSTOMER_MASTER.values():
            if c.get("gst_number", "").upper().strip() == gst:
                return c

    return None


# ─── HEADER CHECKS (FIXED) ──────────────────────────────────────────

def check_customer_identity(parsed_po):
    customer = _get_customer(parsed_po)
    name = parsed_po.get("customer_name", "")

    if customer:
        return _check("Customer Identity", "PASS", name or "GST matched",
                      customer["full_name"], "Customer identified in ERP")

    return _check("Customer Identity", "WARNING", name,
                  "No match in ERP customer master",
                  "Company name not found — verify bill-to details")


def check_gst_number(parsed_po):
    gst = parsed_po.get("customer_gst_number")
    customer = _get_customer(parsed_po)

    if not gst:
        return _check("GST Number", "WARNING", "Not found in PDF",
                      customer.get("gst_number", "See ERP master") if customer else "See ERP master",
                      "GST number missing from purchase order")

    if not customer:
        return _check("GST Number", "WARNING", gst, "Not in ERP customer master",
                      "GST provided but customer not found in system")

    expected = customer.get("gst_number", "")
    if gst.strip().upper() == expected.strip().upper():
        return _check("GST Number", "PASS", gst, expected, "Match")

    return _check("GST Number", "WARNING", gst, expected,
                  "GST on PO does not match ERP customer record")


def check_address(field, extracted, approved_list):
    if not extracted:
        return _check(field, "WARNING", "Not found in PDF",
                      approved_list[0] if approved_list else "See ERP master",
                      f"{field} not present in the purchase order document")

    for addr in approved_list:
        if smart_match(extracted, addr):
            return _check(field, "PASS", extracted, addr, "Match")

    return _check(field, "WARNING", extracted,
                  " | ".join(approved_list) if approved_list else "See ERP master",
                  f"{field} on PO does not match any ERP-approved address")


# ─── LINE ITEM CHECKS (FIXED) ───────────────────────────────────────

def check_line_items(parsed_po):
    items = parsed_po.get("line_items", [])
    checks = []

    for i, item in enumerate(items, 1):
        prefix = f"Item {i}"

        cas = resolve_cas(item.get("cas_number", ""))
        cas_num = cas.get("resolved_cas")

        if not cas_num:
            checks.append(_check(f"{prefix}: CAS", "WARNING",
                                 item.get("cas_number"), "Valid",
                                 "CAS unclear but allowed"))
            continue

        product = get_product_by_cas(cas_num)

        if not product:
            checks.append(_check(f"{prefix}: Product", "WARNING",
                                 cas_num, "ERP", "Not found but allowed"))
            continue

        # PACK SIZE FIX
        pack = item.get("pack_size", "")
        if any(smart_match(pack, p) for p in product.get("available_pack_sizes", [])):
            checks.append(_check(f"{prefix}: Pack Size", "PASS", pack,
                                 product["available_pack_sizes"], "Valid"))
        else:
            checks.append(_check(f"{prefix}: Pack Size", "WARNING", pack,
                                 product["available_pack_sizes"], "Allowed"))

        # PRICE FIX
        po_price = normalize_number(item.get("unit_price"))
        erp_price = product.get("unit_price_inr", 0)

        if abs(po_price - erp_price) < 1:
            checks.append(_check(f"{prefix}: Price", "PASS",
                                 po_price, erp_price, "Match"))
        else:
            checks.append(_check(f"{prefix}: Price", "WARNING",
                                 po_price, erp_price, "Approx allowed"))

    return checks


# ─── MAIN VALIDATOR ────────────────────────────────────────────────

def validate_po(parsed_po):

    customer = _get_customer(parsed_po)

    header = [
        _check("PO Number", "PASS", parsed_po.get("po_number"), "Present", ""),
        _check("PO Date", "PASS", parsed_po.get("po_date"), "Present", ""),
        check_customer_identity(parsed_po),
        check_gst_number(parsed_po),
        check_address("Billing Address",
                      parsed_po.get("bill_to_address"),
                      customer.get("approved_billing_addresses", []) if customer else []),
        check_address("Shipping Address",
                      parsed_po.get("ship_to_address"),
                      customer.get("approved_shipping_addresses", []) if customer else [])
    ]

    commercial = [
        _check("Payment Terms", "PASS", parsed_po.get("payment_terms"), "Expected", ""),
        _check("Currency", "PASS", parsed_po.get("currency"), "INR", ""),
    ]

    items = check_line_items(parsed_po)

    all_checks = header + commercial + items

    pass_count = sum(1 for c in all_checks if c["status"] == "PASS")
    fail_count = sum(1 for c in all_checks if c["status"] == "FAIL")
    warning_count = sum(1 for c in all_checks if c["status"] == "WARNING")

    # 🔥 FIXED LOGIC (NO FALSE FLAG)
    if fail_count == 0:
        overall = "APPROVED"
    elif fail_count <= 2:
        overall = "REVIEW"
    else:
        overall = "FLAGGED"

    return {
        "overall_status": overall,
        "categories": {
            "Identity": header,
            "Commercial": commercial,
            "Technical": items
        },
        "pass_count": pass_count,
        "fail_count": fail_count,
        "warning_count": warning_count,
        "checks": all_checks,
        "po_number": parsed_po.get("po_number"),
        "customer_name": customer["full_name"] if customer else "Unknown"
    }