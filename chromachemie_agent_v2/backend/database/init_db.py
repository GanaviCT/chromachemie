from .database import engine, SessionLocal, Base
from .models import CASLibrary, CustomsChecklist, Vendor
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
    db.close()

if __name__ == "__main__":
    init_db()
