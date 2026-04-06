"""
Audit Logger
------------
Records every PO validation result to a JSON file.
This creates a full audit trail — who validated what, when, and the outcome.
"""

import json
import os
from datetime import datetime


AUDIT_LOG_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "audit_log.json")


def save_validation_result(po_number: str, filename: str, result: dict):
    """
    Saves a PO validation result to the audit log file.

    Args:
        po_number: The PO number (e.g. "PO-2024-00847")
        filename: The original PDF filename
        result: The full validation result dictionary
    """
    # Load existing log
    log = _load_log()

    # Build the new log entry
    entry = {
        "timestamp": datetime.now().isoformat(),
        "po_number": po_number,
        "filename": filename,
        "overall_status": result.get("overall_status", "unknown"),
        "pass_count": result.get("pass_count", 0),
        "fail_count": result.get("fail_count", 0),
        "failed_parameters": [
            check["parameter"] for check in result.get("checks", [])
            if check["status"] == "FAIL"
        ]
    }

    log.append(entry)

    # Save back to file
    _save_log(log)
    return entry


def get_all_entries() -> list:
    """Returns all entries in the audit log."""
    return _load_log()


def get_entry_by_po(po_number: str) -> dict | None:
    """Find a specific PO's audit entry."""
    log = _load_log()
    for entry in log:
        if entry.get("po_number") == po_number:
            return entry
    return None


def _load_log() -> list:
    """Loads the audit log from disk. Returns empty list if file doesn't exist."""
    os.makedirs(os.path.dirname(AUDIT_LOG_PATH), exist_ok=True)
    if not os.path.exists(AUDIT_LOG_PATH):
        return []
    try:
        with open(AUDIT_LOG_PATH, "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return []


def _save_log(log: list):
    """Saves the audit log to disk."""
    os.makedirs(os.path.dirname(AUDIT_LOG_PATH), exist_ok=True)
    with open(AUDIT_LOG_PATH, "w") as f:
        json.dump(log, f, indent=2)
