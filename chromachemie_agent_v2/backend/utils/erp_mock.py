"""
ERP Mock Database
-----------------
Simulates Chromachemie's ERP — 16 real pharma reference standards,
8 major Indian pharma customers. Replace functions below with real API
calls when moving to production.
"""

PRODUCT_MASTER = {
    "50-78-2": {
        "internal_name": "Aspirin Reference Standard",
        "catalogue_number": "A0250000",
        "available_pack_sizes": ["100 mg", "200 mg", "500 mg"],
        "pharmacopoeia": ["USP", "EP", "BP", "IP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0342",
        "unit_price_inr": 12500.00,
        "hsn_code": "2918.22.00",
        "lead_time_days": 15,
    },
    "58-08-2": {
        "internal_name": "Caffeine Anhydrous Reference Standard",
        "catalogue_number": "C0022500",
        "available_pack_sizes": ["250 mg", "500 mg"],
        "pharmacopoeia": ["EP", "USP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-EP-2024-0218",
        "unit_price_inr": 23750.00,
        "hsn_code": "2939.30.00",
        "lead_time_days": 21,
    },
    "69-72-7": {
        "internal_name": "Salicylic Acid Reference Standard",
        "catalogue_number": "S0100000",
        "available_pack_sizes": ["500 mg", "1 g"],
        "pharmacopoeia": ["USP", "EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0089",
        "unit_price_inr": 8900.00,
        "hsn_code": "2918.21.00",
        "lead_time_days": 10,
    },
    "51-67-2": {
        "internal_name": "Tyramine Reference Standard",
        "catalogue_number": "T0050000",
        "available_pack_sizes": ["50 mg", "100 mg"],
        "pharmacopoeia": ["EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-EP-2024-0191",
        "unit_price_inr": 34200.00,
        "hsn_code": "2922.29.90",
        "lead_time_days": 30,
    },
    "57-27-2": {
        "internal_name": "Morphine Sulfate Reference Standard",
        "catalogue_number": "M0570000",
        "available_pack_sizes": ["50 mg", "100 mg", "250 mg"],
        "pharmacopoeia": ["USP", "EP", "BP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0871",
        "unit_price_inr": 67500.00,
        "hsn_code": "2939.11.00",
        "lead_time_days": 45,
    },
    "60-80-0": {
        "internal_name": "Antipyrine Reference Standard",
        "catalogue_number": "A0890000",
        "available_pack_sizes": ["200 mg", "500 mg"],
        "pharmacopoeia": ["USP", "EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0114",
        "unit_price_inr": 15800.00,
        "hsn_code": "2933.11.00",
        "lead_time_days": 12,
    },
    "150-13-0": {
        "internal_name": "4-Aminobenzoic Acid Reference Standard",
        "catalogue_number": "A0140000",
        "available_pack_sizes": ["500 mg", "1 g"],
        "pharmacopoeia": ["USP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0203",
        "unit_price_inr": 9200.00,
        "hsn_code": "2922.49.90",
        "lead_time_days": 18,
    },
    "62-44-2": {
        "internal_name": "Phenacetin Reference Standard",
        "catalogue_number": "P0340000",
        "available_pack_sizes": ["200 mg", "500 mg"],
        "pharmacopoeia": ["EP", "BP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-EP-2024-0456",
        "unit_price_inr": 18400.00,
        "hsn_code": "2924.29.90",
        "lead_time_days": 25,
    },
    "52-86-8": {
        "internal_name": "Haloperidol Reference Standard",
        "catalogue_number": "H0100000",
        "available_pack_sizes": ["50 mg", "100 mg"],
        "pharmacopoeia": ["USP", "EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0309",
        "unit_price_inr": 42000.00,
        "hsn_code": "2933.39.90",
        "lead_time_days": 22,
    },
    "54-31-9": {
        "internal_name": "Furosemide Reference Standard",
        "catalogue_number": "F0890000",
        "available_pack_sizes": ["100 mg", "200 mg", "500 mg"],
        "pharmacopoeia": ["USP", "EP", "BP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0627",
        "unit_price_inr": 16750.00,
        "hsn_code": "2935.90.90",
        "lead_time_days": 14,
    },
    "57-41-0": {
        "internal_name": "Phenytoin Reference Standard",
        "catalogue_number": "P0770000",
        "available_pack_sizes": ["200 mg", "500 mg"],
        "pharmacopoeia": ["USP", "EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-EP-2024-0512",
        "unit_price_inr": 21300.00,
        "hsn_code": "2933.21.00",
        "lead_time_days": 28,
    },
    "59-92-7": {
        "internal_name": "Levodopa Reference Standard",
        "catalogue_number": "L0250000",
        "available_pack_sizes": ["100 mg", "250 mg"],
        "pharmacopoeia": ["USP", "EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0741",
        "unit_price_inr": 38900.00,
        "hsn_code": "2922.50.11",
        "lead_time_days": 35,
    },
    "55-03-8": {
        "internal_name": "L-Thyroxine Sodium Reference Standard",
        "catalogue_number": "L0890000",
        "available_pack_sizes": ["25 mg", "50 mg"],
        "pharmacopoeia": ["USP", "EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0183",
        "unit_price_inr": 89500.00,
        "hsn_code": "2937.19.00",
        "lead_time_days": 40,
    },
    "58-55-9": {
        "internal_name": "Theophylline Reference Standard",
        "catalogue_number": "T0340000",
        "available_pack_sizes": ["200 mg", "500 mg", "1 g"],
        "pharmacopoeia": ["USP", "EP", "BP", "IP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0294",
        "unit_price_inr": 11200.00,
        "hsn_code": "2939.59.00",
        "lead_time_days": 15,
    },
    "53-86-1": {
        "internal_name": "Indomethacin Reference Standard",
        "catalogue_number": "I0340000",
        "available_pack_sizes": ["200 mg", "500 mg"],
        "pharmacopoeia": ["USP", "EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-EP-2024-0388",
        "unit_price_inr": 19600.00,
        "hsn_code": "2933.39.90",
        "lead_time_days": 20,
    },
    "52-01-7": {
        "internal_name": "Spironolactone Reference Standard",
        "catalogue_number": "S0890000",
        "available_pack_sizes": ["100 mg", "200 mg"],
        "pharmacopoeia": ["USP", "EP"],
        "regulatory_cert": "CZ",
        "current_lot": "LOT-USP-2024-0455",
        "unit_price_inr": 28700.00,
        "hsn_code": "2937.29.00",
        "lead_time_days": 18,
    },
}

CUSTOMER_MASTER = {
    "lupin pharmaceuticals": {
        "full_name": "Lupin Pharmaceuticals Ltd",
        "gst_number": "27AABCL1234M1Z5",
        "approved_billing_addresses": [
            "Kalina, Santacruz East, Mumbai - 400 098, Maharashtra",
        ],
        "approved_shipping_addresses": [
            "Plot No. 5, Mandideep Industrial Area, Bhopal - 462046, MP",
            "Tarapur, Boisar, Palghar - 401 506, Maharashtra",
        ],
        "payment_terms": "Net 30 days",
        "currency": "INR",
        "credit_limit": 5000000,
        "tax_rate": 18.0,
        "max_lead_time_days": 60,
    },
    "biocon": {
        "full_name": "Biocon Ltd",
        "gst_number": "29AAACB2220M1ZY",
        "approved_billing_addresses": [
            "20th KM Hosur Road, Electronic City, Bangalore - 560 100, Karnataka",
        ],
        "approved_shipping_addresses": [
            "20th KM Hosur Road, Electronic City, Bangalore - 560 100, Karnataka",
        ],
        "payment_terms": "Net 45 days",
        "currency": "INR",
        "credit_limit": 8000000,
        "tax_rate": 18.0,
        "max_lead_time_days": 90,
    },
    "cipla": {
        "full_name": "Cipla Ltd",
        "gst_number": "27AAACC0482Q1ZF",
        "approved_billing_addresses": [
            "289, Bellasis Road, Mumbai Central, Mumbai - 400 008, Maharashtra",
        ],
        "approved_shipping_addresses": [
            "289, Bellasis Road, Mumbai Central, Mumbai - 400 008, Maharashtra",
            "Village Kumej, Taluka Kadi, Dist. Mehsana - 382 728, Gujarat",
        ],
        "payment_terms": "Net 30 days",
        "currency": "INR",
        "credit_limit": 10000000,
        "tax_rate": 18.0,
        "max_lead_time_days": 60,
    },
    "sun pharma": {
        "full_name": "Sun Pharmaceutical Industries Ltd",
        "gst_number": "24AAACS7555J1ZZ",
        "approved_billing_addresses": [
            "SPARC, Tandalja, Vadodara - 390 012, Gujarat",
        ],
        "approved_shipping_addresses": [
            "SPARC, Tandalja, Vadodara - 390 012, Gujarat",
            "Halol, Panchmahal - 389 350, Gujarat",
        ],
        "payment_terms": "Net 30 days",
        "currency": "INR",
        "credit_limit": 12000000,
        "tax_rate": 18.0,
        "max_lead_time_days": 45,
    },
    "dr reddy": {
        "full_name": "Dr. Reddy's Laboratories Ltd",
        "gst_number": "36AAACD5552C1ZX",
        "approved_billing_addresses": [
            "8-2-337, Road No. 3, Banjara Hills, Hyderabad - 500 034, Telangana",
        ],
        "approved_shipping_addresses": [
            "Bachupally, Medak Dist. - 502 325, Telangana",
            "Srikakulam - 532 402, Andhra Pradesh",
        ],
        "payment_terms": "Net 45 days",
        "currency": "INR",
        "credit_limit": 15000000,
        "tax_rate": 18.0,
        "max_lead_time_days": 90,
    },
}


def get_product_by_cas(cas_number: str) -> dict | None:
    return PRODUCT_MASTER.get(cas_number.strip())


def get_customer_by_name(customer_name: str) -> dict | None:
    if not customer_name:
        return None
    search = customer_name.lower().strip()
    # Try direct key match
    if search in CUSTOMER_MASTER:
        return CUSTOMER_MASTER[search]
    # Try fuzzy match in values
    for key, val in CUSTOMER_MASTER.items():
        if search in val["full_name"].lower() or key in search:
            return val
    return None

def get_current_lot(cas_number: str) -> str | None:
    product = get_product_by_cas(cas_number)
    if product:
        return product.get("current_lot")
    return None


def get_all_cas_numbers() -> list:
    return list(PRODUCT_MASTER.keys())
