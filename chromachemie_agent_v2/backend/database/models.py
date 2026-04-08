from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, ForeignKey, Boolean, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class AuditLog(Base):
    __tablename__ = "audit_log"
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    po_number = Column(String, index=True)
    organization_name = Column(String, index=True) # e.g., "Lupin Pharma"
    filename = Column(String)
    overall_status = Column(String)
    total_value = Column(Float) # e.g., 12500.00
    pass_count = Column(Integer)
    fail_count = Column(Integer)
    warning_count = Column(Integer)
    failed_parameters = Column(JSON)
    full_result = Column(JSON)

class CASLibrary(Base):
    __tablename__ = "cas_library"
    id = Column(Integer, primary_key=True, index=True)
    cas_number = Column(String, unique=True, index=True)
    common_name = Column(String)
    internal_name = Column(String)
    category = Column(String) # e.g., "Reference Standard", "Controlled Substance"

class CustomsChecklist(Base):
    __tablename__ = "customs_checklist"
    id = Column(Integer, primary_key=True, index=True)
    product_category = Column(String, index=True)
    required_documents = Column(JSON) # e.g., ["COO", "COA", "MSDS", "Regulatory Cert"]

class InvoiceReconciliation(Base):
    __tablename__ = "invoice_reconciliation"
    id = Column(Integer, primary_key=True, index=True)
    po_number = Column(String, index=True)
    invoice_number = Column(String)
    grn_number = Column(String)
    status = Column(String) # e.g., "MATCHED", "DISCREPANCY"
    discrepancy_details = Column(JSON)

class Vendor(Base):
    __tablename__ = "vendors"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    category = Column(String)
    score = Column(Integer)
    performance_history = Column(JSON)

class ExceptionTicket(Base):
    __tablename__ = "exception_tickets"
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    po_number = Column(String, index=True)
    organization_name = Column(String)
    failed_parameters = Column(JSON)  # list of failed param names
    assigned_to = Column(String, nullable=True)  # team member name
    status = Column(String, default="OPEN")  # OPEN, IN_PROGRESS, RESOLVED
    resolution_notes = Column(Text, nullable=True)
    audit_log_id = Column(Integer, ForeignKey("audit_log.id"), nullable=True)

class FeedbackLog(Base):
    __tablename__ = "feedback_log"
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    po_number = Column(String, index=True)
    parameter = Column(String)  # which parameter was corrected
    original_extracted = Column(String)  # what LLM extracted
    correct_value = Column(String)  # what human says it should be
    corrected_by = Column(String, nullable=True)
    learned = Column(Boolean, default=False)  # flagged once used in retraining

class BatchJob(Base):
    __tablename__ = "batch_jobs"
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    job_id = Column(String, unique=True, index=True)
    total_files = Column(Integer, default=0)
    processed_files = Column(Integer, default=0)
    approved_count = Column(Integer, default=0)
    flagged_count = Column(Integer, default=0)
    status = Column(String, default="QUEUED")  # QUEUED, PROCESSING, COMPLETE, FAILED
    results = Column(JSON, nullable=True)  # per-file results summary

class CHAChangeLog(Base):
    __tablename__ = "cha_change_log"
    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    product_category = Column(String, index=True)
    change_description = Column(Text)
    old_requirements = Column(JSON, nullable=True)
    new_requirements = Column(JSON, nullable=True)
    changed_by = Column(String, default="CHA Agent")  # who raised the change
    acknowledged = Column(Boolean, default=False)  # team has acknowledged
