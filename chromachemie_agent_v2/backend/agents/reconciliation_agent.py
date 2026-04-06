def match_po_grn_invoice(po_data: dict, grn_data: dict, invoice_data: dict) -> dict:
    """
    Performs a 3-way match between PO, GRN, and Invoice.
    Returns status and discrepancy details.
    """
    discrepancies = []
    
    # 1. Price Match (PO vs Invoice)
    po_total = float(str(po_data.get("total_amount", "0")).replace(",", ""))
    inv_total = float(str(invoice_data.get("total_amount", "0")).replace(",", ""))
    
    if abs(po_total - inv_total) > 0.01:
        discrepancies.append({
            "parameter": "Price Match",
            "message": f"Price mismatch: PO ({po_total}) vs Invoice ({inv_total})",
            "severity": "FAIL"
        })
    
    # 2. Quantity Match (PO vs GRN)
    po_qty = sum(float(item.get("quantity", 0)) for item in po_data.get("line_items", []))
    grn_qty = sum(float(item.get("quantity", 0)) for item in grn_data.get("line_items", []))
    
    if po_qty != grn_qty:
        discrepancies.append({
            "parameter": "Quantity Match",
            "message": f"Quantity mismatch: PO ({po_qty}) vs GRN ({grn_qty})",
            "severity": "WARNING"
        })
        
    # 3. Product Match
    po_products = set(item.get("product_name", "").lower() for item in po_data.get("line_items", []))
    inv_products = set(item.get("product_name", "").lower() for item in invoice_data.get("line_items", []))
    
    if po_products != inv_products:
        discrepancies.append({
            "parameter": "Line Item Match",
            "message": "Product names on Invoice do not match PO",
            "severity": "FAIL"
        })

    status = "MATCHED" if not discrepancies else "DISCREPANCY"
    if any(d["severity"] == "FAIL" for d in discrepancies):
        status = "FLAGGED"

    return {
        "status": status,
        "discrepancies": discrepancies,
        "summary": "3-way match successful" if status == "MATCHED" else f"Found {len(discrepancies)} discrepancies"
    }

def get_procurement_analytics():
    return {
        "total_spend": "₹12.4 Cr",
        "avg_lead_time": "14 Days",
        "top_vendors": ["Sigma Aldrich", "LGC Standards", "Merck KGaA"],
        "savings_achieved": "₹42 Lakhs"
    }
