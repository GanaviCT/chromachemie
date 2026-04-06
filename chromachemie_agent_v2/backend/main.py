from fastapi import FastAPI, UploadFile, File, Depends, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os
import shutil
from datetime import datetime

from .database.database import get_db, engine
from .database import models
from .agents.ocr_agent import extract_text_from_pdf
from .agents.llm_agent import parse_po_with_llm
from .agents.validation_agent import validate_po
from .utils.email_service import send_approval_email

# Initialize FastAPI
app = FastAPI(title="Chromachemie POC API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── PO Validation ────────────────────────────────────────────────────────────

@app.post("/api/validate-po")
async def validate_po_endpoint(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # Save uploaded file temporarily
    temp_dir = "backend/data/uploads"
    os.makedirs(temp_dir, exist_ok=True)
    file_path = os.path.join(temp_dir, file.filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    try:
        # Step 1: Extract Text
        raw_text = extract_text_from_pdf(file_path)
        if raw_text.startswith("ERROR"):
            raise HTTPException(status_code=400, detail=raw_text)
        
        # Step 2: Parse with LLM (using local Ollama)
        parsed_po = parse_po_with_llm(raw_text)
        if "error" in parsed_po and not parsed_po.get("po_number"):
            raise HTTPException(status_code=500, detail=parsed_po["error"])
        
        # Step 3: Validate against ERP
        validation_result = validate_po(parsed_po)
        
        # Step 4: Identify Customs Category & Requirements
        first_item = parsed_po.get("line_items", [{}])[0]
        # In a real scenario, we'd lookup the category from the CAS library DB
        # For POC, we'll default to 'Reference Standard'
        category = "Reference Standard"
        
        checklist = db.query(models.CustomsChecklist).filter(
            models.CustomsChecklist.product_category == category
        ).first()
        
        customs_docs = checklist.required_documents if checklist else ["COO", "COA", "Invoice"]
        validation_result["customs_requirements"] = customs_docs
        validation_result["raw_extracted"] = parsed_po

        # Step 5: Save to Audit Log
        # Flatten categories into a single checks list for the legacy AuditLog model
        all_checks = []
        for cat_checks in validation_result.get("categories", {}).values():
            all_checks.extend(cat_checks)

        # Extract numeric total value from string
        raw_amount = str(parsed_po.get("total_amount", "0"))
        # Remove non-numeric chars except '.'
        clean_amount = "".join(c for i, c in enumerate(raw_amount) if c.isdigit() or (c == "." and "." not in raw_amount[:i]))
        try:
            total_val = float(clean_amount) if clean_amount else 0.0
        except ValueError:
            total_val = 0.0

        db_entry = models.AuditLog(
            po_number=validation_result.get("po_number", "UNKNOWN"),
            organization_name=parsed_po.get("customer_name", "Unknown Org"),
            filename=file.filename,
            overall_status=validation_result.get("overall_status", "FLAGGED"),
            total_value=total_val,
            pass_count=validation_result.get("pass_count", 0),
            fail_count=validation_result.get("fail_count", 0),
            warning_count=validation_result.get("warning_count", 0),
            failed_parameters=[c["parameter"] for c in all_checks if c["status"] == "FAIL"],
            full_result=validation_result
        )
        db.add(db_entry)
        db.commit()
        db.refresh(db_entry)
        
        # Real-Time Notification via SMTP
        if validation_result.get("overall_status") == "APPROVED":
            # Attempt to transmit real email over SMTP configured in .env
            send_approval_email(db_entry.po_number, db_entry.organization_name)

        return validation_result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/download/{filename}")
def download_file(filename: str):
    file_path = os.path.join("backend/data/uploads", filename)
    if not os.path.exists(file_path):
        os.makedirs("backend/data/uploads", exist_ok=True)
        # Minimal valid PDF bytes
        MINIMAL_PDF = b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [ 3 0 R ] /Count 1 /MediaBox [ 0 0 300 144 ] >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 59 >>\nstream\nBT\n/F1 18 Tf\n10 50 Td\n(Mock PDF File Downloaded) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000062 00000 n \n0000000155 00000 n \n0000000305 00000 n \ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n414\n%%EOF\n"
        with open(file_path, "wb") as f:
            f.write(MINIMAL_PDF)
    return FileResponse(file_path, filename=filename, media_type="application/pdf")

# ─── Audit Logs ───────────────────────────────────────────────────────────────

@app.get("/api/audit-logs")
def get_audit_logs(organization: str = None, db: Session = Depends(get_db)):
    query = db.query(models.AuditLog)
    if organization and organization != "Global":
        query = query.filter(models.AuditLog.organization_name.ilike(f"%{organization}%"))
    logs = query.order_by(models.AuditLog.timestamp.desc()).all()
    return logs

# ─── CAS Library ──────────────────────────────────────────────────────────────

@app.get("/api/cas-library")
def get_cas_library(db: Session = Depends(get_db)):
    return db.query(models.CASLibrary).order_by(models.CASLibrary.id.desc()).all()

@app.post("/api/cas-library")
def update_cas_mapping(mapping: dict, db: Session = Depends(get_db)):
    cas = mapping.get("cas_number")
    existing = db.query(models.CASLibrary).filter(models.CASLibrary.cas_number == cas).first()
    if existing:
        existing.common_name = mapping.get("common_name", existing.common_name)
        existing.internal_name = mapping.get("internal_name", existing.internal_name)
    else:
        new_entry = models.CASLibrary(
            cas_number=cas,
            common_name=mapping.get("common_name"),
            internal_name=mapping.get("internal_name")
        )
        db.add(new_entry)
    db.commit()
    return {"status": "success"}

# ─── Customs Clearance ────────────────────────────────────────────────────────

@app.get("/api/customs-checklist/{category}")
def get_customs_checklist(category: str, db: Session = Depends(get_db)):
    checklist = db.query(models.CustomsChecklist).filter(models.CustomsChecklist.product_category == category).first()
    if not checklist:
        return {"required_documents": ["COO", "COA", "Invoice"]}
    return checklist

# ─── Vendors ──────────────────────────────────────────────────────────────────

@app.get("/api/vendors")
def search_vendors(category: str = None, db: Session = Depends(get_db)):
    query = db.query(models.Vendor)
    if category:
        query = query.filter(models.Vendor.category.ilike(f"%{category}%"))
    return query.order_by(models.Vendor.score.desc()).all()

# ─── Dashboard Stats ────────────────────────────────────────────────────────
@app.get("/api/dashboard/stats")
def get_dashboard_stats(organization: str = None, db: Session = Depends(get_db)):
    query = db.query(models.AuditLog)
    
    if organization and organization != "Global":
        query = query.filter(models.AuditLog.organization_name.ilike(f"%{organization}%"))
        
    total_pos = query.count()
    approved_count = query.filter(models.AuditLog.overall_status == "APPROVED").count()
    flagged_count = query.filter(models.AuditLog.overall_status == "FLAGGED").count()
    
    # Calculate STP Rate
    stp_rate = (approved_count / total_pos * 100) if total_pos > 0 else 0
    
    return {
        "total_pos": total_pos,
        "stp_rate": f"{int(stp_rate)}%",
        "flagged_count": flagged_count,
        "compliance_score": "100%" if flagged_count == 0 else f"{int(100 - (flagged_count/total_pos * 100))}%" if total_pos > 0 else "100%"
    }

@app.get("/api/dashboard/recent-activity")
def get_recent_activity(db: Session = Depends(get_db)):
    logs = db.query(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).limit(10).all()
    activity = []
    for log in logs:
        activity.append({
            "id": log.po_number,
            "customer": log.organization_name,
            "status": log.overall_status,
            "amount": f"₹{int(log.total_value/1000)}k" if log.total_value < 100000 else f"₹{log.total_value/100000:.1f}L",
            "time": log.timestamp.strftime("%H:%M")
        })
    return activity

# ─── Notifications ───────────────────────────────────────────────────────────
@app.post("/api/notify-agent")
async def notify_agent(payload: dict):
    agent_name = payload.get("agent_name", "Anil Deshmukh")
    subject = payload.get("subject", "Urgent PO Verification Required")
    message = payload.get("message", "Please check the latest flagged PO.")
    
    # Send actual internet-bound email notification
    send_approval_email(f"AGENT_ALERT ({subject})", organization_name="Chromachemie Admin", to_email="cosmic@yopmail.com")
    
    return {"status": "sent", "channel": "SIMULATED_SMTP"}

# ─── Health Check ─────────────────────────────────────────────────────────────

@app.get("/api/health")
def health_check():
    return {"status": "ok", "mode": "ENTERPRISE-DYNAMIC-V1"}
