"""
main.py
-------
Entry point for the Chromachemie PO Validation Agent.

Run this file to start the application:
    streamlit run main.py
"""

import sys
import os

# Make sure Python can find all our modules
sys.path.insert(0, os.path.dirname(__file__))

from dotenv import load_dotenv
load_dotenv()

from ui.dashboard import setup_page, render_sidebar, render_validate_page, render_audit_log_page, render_how_it_works_page

# ─── App Entry Point ──────────────────────────────────────────────────────────

def main():
    # Apply page settings and styles
    setup_page()

    # Render sidebar and get selected page
    page = render_sidebar()

    # Route to the right page
    if "Validate" in page:
        render_validate_page()
    elif "Audit" in page:
        render_audit_log_page()
    elif "How" in page:
        render_how_it_works_page()


if __name__ == "__main__":
    main()
