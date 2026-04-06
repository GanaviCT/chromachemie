"""
OCR Agent
---------
Reads a PDF purchase order and extracts all text from it.
Uses pdfplumber — no external OCR service needed for text-based PDFs.
"""

import pdfplumber


def extract_text_from_pdf(pdf_file) -> str:
    """
    Takes a PDF file (uploaded via Streamlit or a file path)
    and returns all the text inside it as one big string.

    Args:
        pdf_file: A file-like object (from st.file_uploader) or a file path string.

    Returns:
        A string with all the text extracted from the PDF.
    """
    full_text = ""

    try:
        with pdfplumber.open(pdf_file) as pdf:
            for page_number, page in enumerate(pdf.pages, start=1):
                page_text = page.extract_text()
                if page_text:
                    full_text += f"\n--- Page {page_number} ---\n"
                    full_text += page_text

        if not full_text.strip():
            return "ERROR: No text could be extracted from this PDF. It may be a scanned image."

        return full_text.strip()

    except Exception as e:
        return f"ERROR: Could not read PDF — {str(e)}"


def extract_tables_from_pdf(pdf_file) -> list:
    """
    Extracts tables from a PDF (useful for line-item data in POs).

    Returns:
        A list of tables, where each table is a list of rows.
    """
    all_tables = []

    try:
        with pdfplumber.open(pdf_file) as pdf:
            for page in pdf.pages:
                tables = page.extract_tables()
                if tables:
                    all_tables.extend(tables)
    except Exception as e:
        print(f"Warning: Could not extract tables — {str(e)}")

    return all_tables
