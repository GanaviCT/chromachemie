import os
import pandas as pd
import sqlite3
import random
import json
from datetime import datetime
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import sys

# Add project root to sys.path
sys.path.append(os.getcwd())

from backend.database.models import Base, CASLibrary, Vendor, CustomsChecklist, AuditLog

# Configuration
DB_PATH = "backend/data/poc_database.db"
EXCEL_PATH = "data/kaggle/Pharmaceutical Supply Chain Optimization.xlsx"
CSV_PATH = "data/kaggle/salesdaily.csv"

# SQLite Connection
engine = create_engine(f"sqlite:///{DB_PATH}")
Session = sessionmaker(bind=engine)
session = Session()

def generate_cas():
    return f"{random.randint(10, 999)}-{random.randint(10, 992)}-{random.randint(1, 9)}"

def ingest():
    print(f"🚀 Initializing Data Ingestion from Kaggle Datasets...")
    
    # 1. Clear existing data (except AuditLog to preserve PO history)
    session.query(CASLibrary).delete()
    session.query(Vendor).delete()
    session.query(CustomsChecklist).delete()
    print("🧹 Cleared existing mock registry and vendor tables.")

    # 2. Read datasets
    try:
        df_excel = pd.read_excel(EXCEL_PATH)
        df_csv = pd.read_csv(CSV_PATH)
    except Exception as e:
        print(f"❌ Error reading files: {e}")
        return

    # 3. Process Unique Drugs
    unique_drugs = df_excel['Drug'].unique()
    print(f"📊 Identified {len(unique_drugs)} unique drug molecules for registry.")

    atc_codes = ["M01AB", "M01AE", "N02BA", "N02BE", "N05B", "N05C", "R03", "R06"]
    
    # 4. Ingest CAS Library
    for drug in unique_drugs:
        atc = random.choice(atc_codes)
        item = CASLibrary(
            cas_number=generate_cas(),
            common_name=drug,
            internal_name=f"{drug}_ERP_CODE_{random.randint(100,999)}",
            category=random.choice(["API", "Reference Standard", "Controlled Substance", "Controlled Substance"])
        )
        session.add(item)
    
    # 5. Ingest Vendors (Seed 20 global suppliers linked to these drugs)
    suppliers = [
        "Sigma-Aldrich", "Merck KGaA", "LGC Standards", "TCI Chemicals", 
        "USP India", "PharmaBlock", "Wuxi AppTec", "Thermo Fisher",
        "Honeywell Specialty", "Sandoz", "Evonik", "Lonza", "Dr. Reddy's",
        "Sun Pharma", "Lupin", "Cipla", "Torrent Pharma", "Jubilant",
        "Piramal", "Granules India"
    ]

    for supplier in suppliers:
        perf = []
        for _ in range(5):
            perf.append({
                "date": datetime.now().isoformat(),
                "rating": random.randint(3, 5),
                "delay_days": random.randint(0, 15)
            })
        
        vendor = Vendor(
            name=supplier,
            category="Global Verified Partner",
            score=random.randint(85, 99),
            performance_history=perf
        )
        session.add(vendor)

    # 6. Seed Customs Checklists for Drug Categories
    categories = ["API", "Reference Standard", "Controlled Substance"]
    for cat in categories:
        docs = ["COO", "MSDS", "Packing List"]
        if cat == "Controlled Substance":
            docs.extend(["NCB Permit", "Form 29"])
        if cat == "Reference Standard":
            docs.append("COA")
        
        check = CustomsChecklist(
            product_category=cat,
            required_documents=docs
        )
        session.add(check)

    session.commit()
    print(f"✅ Successfully ingested {len(unique_drugs)} drugs and {len(suppliers)} vendors into the database.")

if __name__ == "__main__":
    ingest()
