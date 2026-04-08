from .database import engine, SessionLocal, Base
from .models import CASLibrary, CustomsChecklist, Vendor, ExceptionTicket, CHAChangeLog, BatchJob
from ..utils.erp_mock import PRODUCT_MASTER, CUSTOMER_MASTER
import json

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Seed CAS Library from Mock
    if not db.query(CASLibrary).first():
        from ..utils.cas_library import CAS_ALIASES
        seen_cas = set()
        for alias, cas in CAS_ALIASES.items():
            if cas not in seen_cas:
                db.add(CASLibrary(cas_number=cas, common_name=alias, internal_name=alias))
                seen_cas.add(cas)

    # Seed Customs Checklist from Mock
    if not db.query(CustomsChecklist).first():
        checklists = [
            CustomsChecklist(product_category="Reference Standard", required_documents=["COO", "COA", "MSDS"]),
            CustomsChecklist(product_category="Controlled Substance", required_documents=["COO", "COA", "MSDS", "Narcotic Permit"]),
            CustomsChecklist(product_category="Dangerous Good", required_documents=["COO", "COA", "MSDS", "DG Certificate"]),
        ]
        db.add_all(checklists)

    # Seed Vendors from Solution Doc
    if not db.query(Vendor).first():
        vendors = [
            Vendor(name="Sigma Aldrich", category="Chemicals", score=95),
            Vendor(name="Merck KGaA", category="Chemicals", score=92),
            Vendor(name="Thermo Fisher", category="Lab Supplies", score=88),
            Vendor(name="LGC Standards", category="Reference Standards", score=94),
        ]
        db.add_all(vendors)

    db.commit()

    # Seed CHA Change Log with sample alerts
    if not db.query(CHAChangeLog).first():
        cha_logs = [
            CHAChangeLog(
                product_category="Controlled Substance",
                change_description="CBEC Circular 14/2026: Narcotic Permit now requires digital signature from NDPS authority in addition to physical copy.",
                old_requirements=["COO", "COA", "MSDS", "Narcotic Permit"],
                new_requirements=["COO", "COA", "MSDS", "Narcotic Permit", "NDPS Digital Clearance"],
                changed_by="CHA: Anil Deshmukh",
                acknowledged=False,
            ),
            CHAChangeLog(
                product_category="Dangerous Good",
                change_description="IMDG 41st Amendment: Updated segregation code for flammable liquids. IMDG/IATA Certificate must reference 2026 edition.",
                old_requirements=["COO", "COA", "MSDS", "DG Certificate"],
                new_requirements=["COO", "COA", "MSDS", "DG Certificate (2026 Ed)", "Segregation Declaration"],
                changed_by="CHA: Anil Deshmukh",
                acknowledged=True,
            ),
        ]
        db.add_all(cha_logs)

    db.commit()
    db.close()

if __name__ == "__main__":
    init_db()
