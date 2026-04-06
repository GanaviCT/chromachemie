from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, ForeignKey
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
