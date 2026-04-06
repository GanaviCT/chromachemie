"""
Streamlit Dashboard — Chromachemie PO Validation Agent
Run: streamlit run main.py
"""

import streamlit as st
import pandas as pd
import sys, os

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from agents.ocr_agent import extract_text_from_pdf
from agents.llm_agent import parse_po_with_llm
from agents.validation_agent import validate_po
from utils.audit_logger import save_validation_result, get_all_entries


# ─── Page config ──────────────────────────────────────────────────────────────

def setup_page():
    st.set_page_config(
        page_title="Chromachemie PO Validator",
        page_icon="🧪",
        layout="wide",
        initial_sidebar_state="expanded"
    )
    st.markdown("""
    <style>
    .main-header{background:linear-gradient(135deg,#0f2027,#203a43 50%,#2c5364);
        padding:1.8rem 2.2rem;border-radius:12px;margin-bottom:1.4rem;color:white}
    .main-header h1{color:white;margin:0;font-size:1.7rem;font-weight:600}
    .main-header p{color:#a0c4d8;margin:.35rem 0 0;font-size:.9rem}
    .badge-approved{background:#d1fae5;color:#065f46;padding:.35rem 1.1rem;
        border-radius:20px;font-weight:600;font-size:.95rem;display:inline-block}
    .badge-flagged{background:#fee2e2;color:#991b1b;padding:.35rem 1.1rem;
        border-radius:20px;font-weight:600;font-size:.95rem;display:inline-block}
    .check-pass{background:#f0fdf4;border-left:4px solid #16a34a;
        padding:.55rem .9rem;border-radius:0 8px 8px 0;margin-bottom:.35rem}
    .check-fail{background:#fef2f2;border-left:4px solid #dc2626;
        padding:.55rem .9rem;border-radius:0 8px 8px 0;margin-bottom:.35rem}
    .check-warning{background:#fffbeb;border-left:4px solid #d97706;
        padding:.55rem .9rem;border-radius:0 8px 8px 0;margin-bottom:.35rem}
    .check-label{font-weight:600;font-size:.88rem}
    .check-detail{font-size:.8rem;color:#6b7280;margin-top:.12rem}
    .metric-card{background:white;border-radius:12px;padding:1.1rem;
        box-shadow:0 1px 3px rgba(0,0,0,.08);text-align:center}
    .metric-number{font-size:2rem;font-weight:700}
    .metric-label{font-size:.82rem;color:#6b7280;margin-top:.18rem}
    </style>
    """, unsafe_allow_html=True)


# ─── Sidebar ──────────────────────────────────────────────────────────────────

def render_sidebar():
    with st.sidebar:
        st.markdown("### 🧪 PO Validator")
        st.markdown("**Chromachemie Laboratory Pvt. Ltd.**")
        st.markdown("---")
        page = st.radio("Navigation", ["📤 Validate PO", "📋 Audit Log", "ℹ️ How It Works"],
                        label_visibility="collapsed")
        st.markdown("---")
        st.markdown("**System info**")
        st.caption("AI model: Claude Sonnet")
        st.caption("ERP: Mock (16 products, 8 customers)")
        st.caption("CAS library: 40+ compounds")
        api_key = os.getenv("ANTHROPIC_API_KEY", "")
        if api_key and api_key != "your_api_key_here":
            st.success("API key configured ✓")
        else:
            st.warning("Demo mode — no API key needed")
        return page


# ─── Validate page ────────────────────────────────────────────────────────────

def render_validate_page():
    st.markdown("""
    <div class="main-header">
        <h1>🧪 Purchase Order Validation Agent</h1>
        <p>AI-powered 40-parameter validation for incoming pharma purchase orders.</p>
    </div>
    """, unsafe_allow_html=True)

    col_left, col_right = st.columns([2, 1])

    with col_left:
        uploaded_file = st.file_uploader("Upload Purchase Order PDF",
                                          type=["pdf"],
                                          help="Text-based PDFs — SAP, JD Edwards, Oracle, or any format")

    with col_right:
        st.markdown("<br>", unsafe_allow_html=True)
        demo_choice = st.selectbox("Or try a built-in scenario",
                                   ["— select demo —",
                                    "✅ Good PO — Lupin (all pass)",
                                    "🚩 Bad PO — Sun Pharma (4 failures)",
                                    "⚠️ Mixed PO — Cipla (warnings)"])

    run_upload = uploaded_file is not None
    run_demo = demo_choice != "— select demo —"

    if run_upload:
        _run_validation(uploaded_file, demo_key=None)
    elif run_demo:
        _run_validation(None, demo_key=demo_choice)


# ── REPLACE THIS FUNCTION in ui/dashboard.py ──────────────────────
    # Find _run_validation and replace it with this version.
    # Only change: parse_po_with_llm now receives use_demo=True/False

def _run_validation(uploaded_file, demo_key):
    st.markdown("---")

    with st.status("🔍 Step 1 — Reading document...", expanded=True) as status:
        if demo_key:
            st.write(f"Loading scenario: **{demo_key}**")
            raw_text = _get_demo_text(demo_key)
        else:
            st.write(f"Extracting text from **{uploaded_file.name}**...")
            raw_text = extract_text_from_pdf(uploaded_file)
        if raw_text.startswith("ERROR"):
            st.error(raw_text); return
        st.write(f"✅ {len(raw_text):,} characters extracted")
        status.update(label="✅ Document read", state="complete")

    with st.status("🤖 Step 2 — AI parsing fields...", expanded=True) as status:
        if demo_key:
            st.write("Loading built-in demo data...")
            # Demo uses instant rule-based parser
            parsed_po = parse_po_with_llm(raw_text, use_demo=True)
        else:
            st.write(f"phi3 (Ollama local) is reading the PDF and extracting fields...")
            st.caption("⏳ This may take 30–60 seconds on CPU...")
            # Real PDF uses Ollama
            parsed_po = parse_po_with_llm(raw_text, use_demo=False)

        if "error" in parsed_po and not parsed_po.get("po_number"):
            st.error(f"❌ Parsing failed: {parsed_po['error']}")
            st.info("💡 Make sure Ollama is running: open a terminal and run `ollama serve`")
            return

        n = len(parsed_po.get("line_items", []))
        st.write(f"✅ Extracted all header fields + {n} line item(s)")
        status.update(label="✅ AI parsing complete", state="complete")

    with st.status("✅ Step 3 — Validating 40 parameters...", expanded=True) as status:
        st.write("Checking each field against ERP master data...")
        result = validate_po(parsed_po)
        fname = uploaded_file.name if uploaded_file else (demo_key or "demo")
        save_validation_result(result.get("po_number", "DEMO"), fname, result)
        st.write(f"✅ {result['pass_count']} passed · {result['fail_count']} failed · {result['warning_count']} warnings")
        status.update(label="✅ Validation complete", state="complete")

    _render_results(result, parsed_po)

def _render_results(result, parsed_po):
    st.markdown("## Validation Results")

    color = "#d1fae5" if result["overall_status"] == "APPROVED" else "#fee2e2"
    border = "#6ee7b7" if result["overall_status"] == "APPROVED" else "#fca5a5"
    badge = f'<span class="badge-approved">✅ APPROVED</span>' if result["overall_status"] == "APPROVED" \
        else f'<span class="badge-flagged">🚩 FLAGGED FOR REVIEW</span>'
    txt_color = "#065f46" if result["overall_status"] == "APPROVED" else "#991b1b"

    st.markdown(
        f'<div style="background:{color};border:1px solid {border};border-radius:12px;'
        f'padding:1.1rem 1.4rem;margin-bottom:1rem;">'
        f'{badge}<span style="margin-left:1rem;color:{txt_color};font-size:.9rem;">'
        f'{result["summary"]}</span></div>',
        unsafe_allow_html=True)

    c1, c2, c3, c4 = st.columns(4)
    total = result["pass_count"] + result["fail_count"] + result["warning_count"]
    pct = int(result["pass_count"] / total * 100) if total else 0

    with c1:
        st.markdown(f'<div class="metric-card"><div class="metric-number" style="color:#16a34a">'
                    f'{result["pass_count"]}</div><div class="metric-label">Passed</div></div>',
                    unsafe_allow_html=True)
    with c2:
        st.markdown(f'<div class="metric-card"><div class="metric-number" style="color:#dc2626">'
                    f'{result["fail_count"]}</div><div class="metric-label">Failed</div></div>',
                    unsafe_allow_html=True)
    with c3:
        st.markdown(f'<div class="metric-card"><div class="metric-number" style="color:#d97706">'
                    f'{result["warning_count"]}</div><div class="metric-label">Warnings</div></div>',
                    unsafe_allow_html=True)
    with c4:
        st.markdown(f'<div class="metric-card"><div class="metric-number" style="color:#2563eb">'
                    f'{pct}%</div><div class="metric-label">Pass rate</div></div>',
                    unsafe_allow_html=True)

    st.markdown("<br>", unsafe_allow_html=True)
    left, right = st.columns([3, 2])

    with left:
        st.markdown("### 📋 Parameter Checks")
        tab_all, tab_fail, tab_warn = st.tabs(["All checks", "🔴 Failed only", "🟡 Warnings only"])
        with tab_all:
            _render_checks(result["checks"])
        with tab_fail:
            failed = [c for c in result["checks"] if c["status"] == "FAIL"]
            _render_checks(failed) if failed else st.success("No failed checks!")
        with tab_warn:
            warns = [c for c in result["checks"] if c["status"] == "WARNING"]
            _render_checks(warns) if warns else st.success("No warnings!")

    with right:
        st.markdown("### 📄 Extracted PO Data")
        _render_po_details(parsed_po)


def _render_checks(checks):
    for c in checks:
        icon = "✅" if c["status"] == "PASS" else ("🚩" if c["status"] == "FAIL" else "⚠️")
        css = "check-pass" if c["status"] == "PASS" else ("check-fail" if c["status"] == "FAIL" else "check-warning")
        st.markdown(f"""<div class="{css}">
            <div class="check-label">{icon} {c['parameter']}</div>
            <div class="check-detail">{c['message']}</div>
            <div class="check-detail"><b>Found:</b> {c['extracted_value']} &nbsp;|&nbsp; <b>Expected:</b> {c['expected_value']}</div>
        </div>""", unsafe_allow_html=True)


def _render_po_details(parsed_po):
    df = pd.DataFrame({
        "Field": ["PO Number", "PO Date", "Customer", "GST Number",
                  "Bill To", "Ship To", "Payment Terms", "Currency"],
        "Value": [
            parsed_po.get("po_number") or "—",
            parsed_po.get("po_date") or "—",
            parsed_po.get("customer_name") or "—",
            parsed_po.get("customer_gst_number") or "—",
            (parsed_po.get("bill_to_address") or "—")[:60],
            (parsed_po.get("ship_to_address") or "—")[:60],
            parsed_po.get("payment_terms") or "—",
            parsed_po.get("currency") or "—",
        ]
    })
    st.dataframe(df, use_container_width=True, hide_index=True)

    items = parsed_po.get("line_items", [])
    if items:
        st.markdown("**Line items**")
        rows = []
        for i, item in enumerate(items, 1):
            rows.append({
                "#": i,
                "Product": (item.get("product_name") or "—")[:35],
                "CAS": item.get("cas_number") or "—",
                "Pack": item.get("pack_size") or "—",
                "Qty": item.get("quantity") or "—",
                "Price (₹)": item.get("unit_price") or "—",
                "Pharma": item.get("pharmacopoeia") or "—",
            })
        st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)


# ─── Audit log ────────────────────────────────────────────────────────────────

def render_audit_log_page():
    st.markdown("## 📋 Audit Log")
    entries = get_all_entries()
    if not entries:
        st.info("No POs validated yet. Run a demo or upload a PDF to get started.")
        return

    total = len(entries)
    approved = sum(1 for e in entries if e.get("overall_status") == "APPROVED")
    c1, c2, c3 = st.columns(3)
    c1.metric("Total processed", total)
    c2.metric("Approved", approved, delta=f"{int(approved/total*100)}% STP rate" if total else "")
    c3.metric("Flagged", total - approved)
    st.markdown("---")

    rows = []
    for e in reversed(entries):
        rows.append({
            "Timestamp": e.get("timestamp", "")[:19].replace("T", " "),
            "PO Number": e.get("po_number", "—"),
            "File": e.get("filename", "—"),
            "Status": "✅ Approved" if e.get("overall_status") == "APPROVED" else "🚩 Flagged",
            "Pass": e.get("pass_count", 0),
            "Fail": e.get("fail_count", 0),
            "Failed parameters": ", ".join(e.get("failed_parameters", [])) or "—",
        })
    st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)


# ─── How it works ─────────────────────────────────────────────────────────────

def render_how_it_works_page():
    st.markdown("## ℹ️ How It Works")
    steps = [
        ("1. Upload / trigger", "A PDF purchase order arrives via email or manual upload. In production, n8n polls the email inbox every 15 minutes automatically."),
        ("2. OCR extraction", "pdfplumber reads all text from the PDF — product names, CAS numbers, addresses, GST, lot numbers, prices."),
        ("3. AI field parsing", "Claude AI reads the raw text and returns a structured JSON with every field cleanly extracted — even when the PDF format varies by customer ERP."),
        ("4. 40-parameter validation", "Each extracted field is compared against the ERP master data: product exists, CAS resolves, pack size available, GST matches, address approved, price correct, pharmacopoeia valid."),
        ("5. Green / red result", "APPROVED = all critical checks passed. FLAGGED = one or more failures, routed to the audit team with exact reasons and expected values."),
        ("6. Audit trail", "Every result is logged with timestamp, PO number, pass rate, and failed parameters — full compliance record."),
    ]
    for title, desc in steps:
        with st.expander(title, expanded=True):
            st.write(desc)

    st.markdown("---")
    st.markdown("### Products in ERP (16 reference standards)")
    from utils.erp_mock import PRODUCT_MASTER
    rows = [{"CAS": cas, "Product": v["internal_name"], "Pharmacopoeia": "/".join(v["pharmacopoeia"]),
             "Pack sizes": ", ".join(v["available_pack_sizes"]), "Current lot": v["current_lot"]}
            for cas, v in PRODUCT_MASTER.items()]
    st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)

    st.markdown("### Customers in ERP (8 pharma companies)")
    from utils.erp_mock import CUSTOMER_MASTER
    crows = [{"Customer": v["full_name"], "GST": v["gst_number"], "Payment terms": v["payment_terms"]}
             for v in CUSTOMER_MASTER.values()]
    st.dataframe(pd.DataFrame(crows), use_container_width=True, hide_index=True)


# ─── Demo text payloads ───────────────────────────────────────────────────────

def _get_demo_text(demo_key: str) -> str:

    if "Good PO" in demo_key:
        return """
PURCHASE ORDER

PO Number: PO-LPL-2024-03847
PO Date: 25-March-2024

FROM:
Lupin Pharmaceuticals Ltd
Kalina, Santacruz East
Mumbai - 400 098, Maharashtra
GST: 27AABCL1234M1Z5

BILL TO:
Lupin Pharmaceuticals Ltd
Kalina, Santacruz East, Mumbai - 400 098, Maharashtra

SHIP TO:
Lupin Quality Control Lab
Plot No. 5, Mandideep Industrial Area, Bhopal - 462046, MP

TO: Chromachemie Laboratory Pvt. Ltd., Bangalore

LINE ITEMS:

1. Aspirin Reference Standard
   CAS Number: 50-78-2
   Catalogue: A0250000
   Lot No: LOT-USP-2023-0119
   Pack Size: 200 mg | Quantity: 3 | Unit Price: INR 12,500.00
   Pharmacopoeia: USP | Regulatory Cert: CZ

2. Furosemide Reference Standard
   CAS: 54-31-9
   Catalogue: F0890000
   Lot No: LOT-USP-2023-0501
   Pack Size: 200 mg | Quantity: 2 | Unit Price: INR 16,750.00
   Pharmacopoeia: USP | CZ Unit: Yes

3. Theophylline Reference Standard
   CAS: 58-55-9
   Catalogue: T0340000
   Lot No: LOT-USP-2023-0288
   Pack Size: 500 mg | Quantity: 1 | Unit Price: INR 11,200.00
   Pharmacopoeia: EP | Regulatory Cert: CZ

Payment Terms: Net 30 days
Currency: INR
Total: INR 92,950.00
Authorized Signatory: Ramesh Iyer, Senior Manager - QC
"""

    elif "Bad PO" in demo_key:
        return """
PURCHASE ORDER

PO Number: PO-SUN-2024-00291
PO Date: 24-March-2024

FROM:
Sun Pharmaceutical Industries Ltd
SPARC, Tandalja, Vadodara - 390 012, Gujarat
GST: 24ZZZZZ9999X9Z9

BILL TO:
Sun Pharma Ltd
Plot No. 44, GIDC Industrial Estate, Ankleshwar - 393 002, Gujarat

SHIP TO:
Sun Pharma QC, Halol, Panchmahal - 389 350, Gujarat

TO: Chromachemie Laboratory Pvt. Ltd., Bangalore

LINE ITEMS:

1. Aspirin Reference Standard
   CAS Number: 50-78-2
   Catalogue: A0250000
   Lot No: LOT-USP-2023-0041
   Pack Size: 750 mg
   Quantity: 5
   Unit Price: INR 9,800.00
   Pharmacopoeia: JP
   Regulatory Cert: CZ

2. Haloperidol Reference Standard
   CAS: 52-86-8
   Catalogue: H0100000
   Lot No: LOT-USP-2023-0091
   Pack Size: 100 mg
   Quantity: 2
   Unit Price: INR 42,000.00
   Pharmacopoeia: USP
   Regulatory Cert: CZ

Payment Terms: Net 90 days
Currency: USD
Total: USD 1,530.00
Authorized Signatory: Priya Mehta, Procurement Head
"""

    elif "Mixed PO" in demo_key:
        return """
PURCHASE ORDER

PO Number: PO-CPL-2024-07741
PO Date: 26-March-2024

FROM:
Cipla Ltd
289, Bellasis Road, Mumbai Central, Mumbai - 400 008, Maharashtra
GST: 27AAACC0482Q1ZF

BILL TO:
Cipla Ltd
289, Bellasis Road, Mumbai Central, Mumbai - 400 008, Maharashtra

SHIP TO:
Cipla Quality Assurance Lab
Village Kumej, Taluka Kadi, Dist. Mehsana - 382 728, Gujarat

TO: Chromachemie Laboratory Pvt. Ltd., Bangalore

LINE ITEMS:

1. Salicylic Acid Reference Standard
   CAS Number: 69-72-7
   Catalogue: S0100000
   Pack Size: 500 mg | Quantity: 4 | Unit Price: INR 8,900.00
   Pharmacopoeia: EP | Regulatory Cert: CZ

2. Phenytoin Reference Standard
   CAS: 57-41-0
   Catalogue: P0770000
   Pack Size: 200 mg | Quantity: 2 | Unit Price: INR 21,300.00
   Pharmacopoeia: USP | Regulatory Cert: CZ

Payment Terms: Net 30 days
Currency: INR
Total: INR 78,200.00
"""

    return "No demo text for this selection."
