"""
Compliance Report Generator
Generates a printable PDF audit report for a single PO validation result.
"""
from fpdf import FPDF
from datetime import datetime
import unicodedata
import re

def safe_str(text, maxlen=None) -> str:
    """Convert any text to a latin-1 safe ASCII string for fpdf Helvetica font."""
    if text is None:
        return '-'
    text = str(text)
    # Replace common unicode symbols with ASCII equivalents
    replacements = {
        '\u2014': '-', '\u2013': '-', '\u2012': '-',  # em/en dash
        '\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"',  # quotes
        '\u00b7': '.', '\u2022': '*', '\u2023': '>',  # bullets
        '\u2192': '->', '\u21b3': '->', '\u2193': 'v', # arrows
        '\u20b9': 'Rs.', '\u00a3': 'GBP ', '\u20ac': 'EUR ',  # currency
        '\u2713': 'OK', '\u2714': 'OK', '\u2715': 'X', '\u2716': 'X',
    }
    for char, replacement in replacements.items():
        text = text.replace(char, replacement)
    # Drop any remaining non-latin-1 characters
    text = text.encode('latin-1', errors='replace').decode('latin-1')
    if maxlen:
        text = text[:maxlen]
    return text


# ─── Colour Palette ──────────────────────────────────────────────────────────
C_DARK      = (15, 23, 42)       # Slate-900  (header bg)
C_PRIMARY   = (99, 102, 241)      # Indigo-500 (brand)
C_PASS      = (16, 185, 129)      # Emerald-500
C_WARN      = (245, 158, 11)      # Amber-500
C_FAIL      = (239, 68, 68)       # Rose-500
C_LIGHT     = (248, 250, 252)     # Slate-50   (row bg)
C_BORDER    = (226, 232, 240)     # Slate-200
C_TEXT      = (30, 41, 59)        # Slate-800
C_MUTED     = (100, 116, 139)     # Slate-500
C_WHITE     = (255, 255, 255)


class ComplianceReport(FPDF):
    def __init__(self, log_entry):
        super().__init__()
        self.log = log_entry
        self.set_auto_page_break(auto=True, margin=15)
        self.set_margins(15, 15, 15)

    # ── Header ───────────────────────────────────────────────────────────────
    def header(self):
        # Dark top bar
        self.set_fill_color(*C_DARK)
        self.rect(0, 0, 210, 18, "F")

        self.set_font("Helvetica", "B", 9)
        self.set_text_color(*C_WHITE)
        self.set_xy(15, 4)
        self.cell(0, 8, "CHROMACHEMIE PVT. LTD  -  AI COMPLIANCE AUDIT REPORT", align="L")

        self.set_font("Helvetica", "", 7)
        self.set_text_color(148, 163, 184)   # slate-400
        self.set_xy(15, 10)
        self.cell(0, 5, f"Generated: {datetime.now().strftime('%d %b %Y  %H:%M IST')}  |  CONFIDENTIAL", align="L")
        self.ln(6)

    # ── Footer ───────────────────────────────────────────────────────────────
    def footer(self):
        self.set_y(-12)
        self.set_fill_color(*C_DARK)
        self.rect(0, 285, 210, 12, "F")
        self.set_font("Helvetica", "", 7)
        self.set_text_color(148, 163, 184)
        self.cell(0, 10, f"Chromachemie AI Platform  |  Page {self.page_no()}  |  System-generated official audit record.", align="C")

    # ── Helpers ──────────────────────────────────────────────────────────────
    def _section_title(self, title: str):
        self.set_fill_color(*C_PRIMARY)
        self.set_text_color(*C_WHITE)
        self.set_font("Helvetica", "B", 8)
        self.cell(0, 7, f"  {safe_str(title)}", ln=True, fill=True)
        self.ln(2)

    def _kv_row(self, label: str, value: str, shade=False):
        self.set_fill_color(*C_LIGHT) if shade else self.set_fill_color(*C_WHITE)
        self.set_font("Helvetica", "B", 7.5)
        self.set_text_color(*C_MUTED)
        self.cell(55, 7, f"  {safe_str(label)}", fill=True)
        self.set_font("Helvetica", "", 7.5)
        self.set_text_color(*C_TEXT)
        self.cell(0, 7, safe_str(value) if value else "-", ln=True, fill=True)

    def _status_badge(self, status: str, x, y, w=28, h=7):
        color_map = {
            "PASS":    C_PASS,
            "FAIL":    C_FAIL,
            "WARNING": C_WARN,
            "APPROVED": C_PASS,
            "FLAGGED":  C_FAIL,
            "REVIEW":   C_WARN,
        }
        col = color_map.get(status, C_MUTED)
        self.set_fill_color(*col)
        self.set_draw_color(*col)
        self.set_xy(x, y)
        self.set_font("Helvetica", "B", 6.5)
        self.set_text_color(*C_WHITE)
        self.cell(w, h, status, border=0, align="C", fill=True)
        self.set_draw_color(*C_BORDER)

    # ── Build ─────────────────────────────────────────────────────────────────
    def build(self) -> bytes:
        self.add_page()
        log = self.log
        full = log.get("full_result") or {}
        categories = full.get("categories", {})
        all_checks = []
        for cat_checks in categories.values():
            all_checks.extend(cat_checks)

        total   = (log.get("pass_count", 0) + log.get("fail_count", 0) + log.get("warning_count", 0)) or 1
        score   = round(log.get("pass_count", 0) / total * 100)
        status  = log.get("overall_status", "UNKNOWN")

        # ── Hero Banner ───────────────────────────────────────────────────────
        # Overall status coloured stripe
        status_color = C_PASS if status == "APPROVED" else C_FAIL if status == "FLAGGED" else C_WARN
        self.set_fill_color(*status_color)
        self.rect(0, 18, 8, 50, "F")

        self.set_xy(15, 20)
        self.set_font("Helvetica", "B", 20)
        self.set_text_color(*C_TEXT)
        self.cell(0, 10, "Purchase Order Validation Report", ln=True)

        self.set_x(15)
        self.set_font("Helvetica", "", 9)
        self.set_text_color(*C_MUTED)
        self.cell(0, 6, f"PO: {safe_str(log.get('po_number'))}   |   Vendor: {safe_str(log.get('organization_name'))}   |   File: {safe_str(log.get('filename'))}", ln=True)

        # Score circle (drawn as filled rect)
        self.set_fill_color(*status_color)
        self.rect(155, 20, 40, 22, "F")
        self.set_xy(155, 22)
        self.set_font("Helvetica", "B", 18)
        self.set_text_color(*C_WHITE)
        self.cell(40, 10, f"{score}%", align="C", ln=True)
        self.set_x(155)
        self.set_font("Helvetica", "B", 7)
        self.cell(40, 5, "COMPLIANCE SCORE", align="C", ln=True)
        self.set_x(155)
        self.set_font("Helvetica", "B", 7)
        self.cell(40, 5, status, align="C")
        self.ln(8)

        # ── Summary Scorecard ─────────────────────────────────────────────────
        self.set_y(52)
        self._section_title("VALIDATION SCORECARD")

        box_w = 57
        boxes = [
            ("PASSED",   log.get("pass_count", 0),    C_PASS),
            ("WARNINGS", log.get("warning_count", 0), C_WARN),
            ("FAILED",   log.get("fail_count", 0),    C_FAIL),
        ]
        start_x = 15
        for label, val, col in boxes:
            self.set_fill_color(*col)
            self.rect(start_x, self.get_y(), box_w - 2, 20, "F")
            self.set_xy(start_x, self.get_y() + 2)
            self.set_font("Helvetica", "B", 20)
            self.set_text_color(*C_WHITE)
            self.cell(box_w - 2, 10, str(val), align="C", ln=False)
            self.set_xy(start_x, self.get_y() + 10)
            self.set_font("Helvetica", "B", 7)
            self.cell(box_w - 2, 6, label, align="C")
            start_x += box_w

        self.ln(14)

        # Score bar
        self.set_x(15)
        bar_w = 180
        self.set_fill_color(*C_BORDER)
        self.rect(15, self.get_y(), bar_w, 5, "F")
        self.set_fill_color(*status_color)
        self.rect(15, self.get_y(), bar_w * score / 100, 5, "F")
        self.ln(8)

        # ── PO Details ────────────────────────────────────────────────────────
        self._section_title("DOCUMENT DETAILS")
        raw = full.get("raw_extracted", {})
        details = [
            ("PO Number",        log.get("po_number")),
            ("PO Date",          raw.get("po_date")),
            ("Vendor / Customer", log.get("organization_name")),
            ("GST Number",       raw.get("customer_gst_number")),
            ("Payment Terms",    raw.get("payment_terms")),
            ("Currency",         raw.get("currency")),
            ("Total Amount",     raw.get("total_amount")),
            ("Source File",      log.get("filename")),
            ("Processed At",     str(log.get("timestamp", ""))[:19]),
            ("Overall Status",   status),
        ]
        for i, (k, v) in enumerate(details):
            self._kv_row(k, v or "—", shade=(i % 2 == 0))
        self.ln(4)

        # ── Per-Check Results ─────────────────────────────────────────────────
        if all_checks:
            self._section_title("PARAMETER-LEVEL VALIDATION RESULTS")

            # Table header
            self.set_fill_color(*C_DARK)
            self.set_text_color(*C_WHITE)
            self.set_font("Helvetica", "B", 7)
            cols = [("PARAMETER", 60), ("FOUND IN PDF", 55), ("ERP EXPECTS", 45), ("STATUS", 20)]
            for h_label, w in cols:
                self.cell(w, 6, f"  {h_label}", fill=True)
            self.ln()

            # Rows
            for i, chk in enumerate(all_checks):
                shade = (i % 2 == 0)
                row_h = 7
                self.set_fill_color(*C_LIGHT) if shade else self.set_fill_color(*C_WHITE)
                self.set_text_color(*C_TEXT)
                self.set_font("Helvetica", "B" if chk["status"] == "FAIL" else "", 7)

                # Highlight failed rows with left border colour
                if chk["status"] == "FAIL":
                    self.set_fill_color(254, 242, 242)   # rose-50
                elif chk["status"] == "WARNING":
                    self.set_fill_color(255, 251, 235)   # amber-50

                row_y = self.get_y()
                self.cell(60, row_h, safe_str(f"  {chk.get('parameter','')}", 40), fill=True)

                self.set_font("Helvetica", "", 6.5)
                extracted = safe_str(chk.get("extracted_value", "-"), 32)
                expected  = safe_str(chk.get("expected_value",  "-"), 28)
                self.cell(55, row_h, f"  {extracted}", fill=True)
                self.cell(45, row_h, f"  {expected}", fill=True)

                # Status badge in last cell
                status_str = safe_str(chk.get("status", "-"))
                self._status_badge(status_str, self.get_x(), row_y, w=20, h=row_h)
                self.ln(row_h)

                # If failed: print the reason on next row
                if chk["status"] in ("FAIL", "WARNING") and chk.get("message"):
                    self.set_fill_color(240, 240, 255)
                    self.set_font("Helvetica", "I", 6.5)
                    self.set_text_color(*C_MUTED)
                    self.cell(5, 5, "", fill=False)
                    self.cell(175, 5, f"  >> Reason: {safe_str(chk['message'], 95)}", fill=True, ln=True)

            self.ln(4)

        # ── Line Items ────────────────────────────────────────────────────────
        items = raw.get("line_items", [])
        if items:
            self._section_title("ORDERED LINE ITEMS")
            self.set_fill_color(*C_DARK)
            self.set_text_color(*C_WHITE)
            self.set_font("Helvetica", "B", 7)
            for h_label, w in [("ITEM", 60), ("CAS NUMBER", 35), ("PACK SIZE", 30), ("QTY", 20), ("UNIT PRICE", 35)]:
                self.cell(w, 6, f"  {h_label}", fill=True)
            self.ln()

            for i, item in enumerate(items):
                shade = (i % 2 == 0)
                self.set_fill_color(*C_LIGHT) if shade else self.set_fill_color(*C_WHITE)
                self.set_text_color(*C_TEXT)
                self.set_font("Helvetica", "", 7)
                self.cell(60, 6, safe_str(f"  {item.get('product_name','')}", 33), fill=True)
                self.cell(35, 6, f"  {safe_str(item.get('cas_number','-'))}", fill=True)
                self.cell(30, 6, f"  {safe_str(item.get('pack_size','-'))}", fill=True)
                self.cell(20, 6, f"  {safe_str(item.get('quantity','-'))}", fill=True)
                self.cell(35, 6, f"  {safe_str(item.get('unit_price','-'))}", fill=True, ln=True)
            self.ln(4)

        # ── Signature Block ───────────────────────────────────────────────────
        self._section_title("AUDIT SIGN-OFF")
        self.set_font("Helvetica", "", 8)
        self.set_text_color(*C_MUTED)
        self.multi_cell(0, 5,
            "This report was generated automatically by the Chromachemie AI Validation Platform. "
            "It reflects the system's automated assessment of the submitted purchase order against ERP master data. "
            "For disputes or corrections, raise an Exception Ticket through the platform Exception Desk module.", align="L")
        self.ln(4)

        # Signature lines
        sig_y = self.get_y()
        for label, x in [("Validated By (AI System)", 15), ("Reviewed By (Audit Agent)", 80), ("Approved By (Manager)", 145)]:
            self.set_xy(x, sig_y)
            self.set_font("Helvetica", "", 7)
            self.set_text_color(*C_MUTED)
            self.cell(55, 5, label, align="C")
        self.ln(8)
        for x in [15, 80, 145]:
            self.set_fill_color(*C_BORDER)
            self.rect(x, self.get_y(), 55, 0.5, "F")
        self.ln(6)

        return bytes(self.output())


def generate_compliance_report(log_entry: dict) -> bytes:
    """Entry point — returns raw PDF bytes."""
    pdf = ComplianceReport(log_entry)
    return pdf.build()
