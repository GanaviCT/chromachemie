from agents.llm_agent import parse_po_with_llm

sample = """
PURCHASE ORDER
PO Number: PO-TEST-001
PO Date: 27-March-2024
FROM: Lupin Pharmaceuticals Ltd
GST: 27AABCL1234M1Z5
LINE ITEMS:
1. Aspirin Reference Standard
   CAS: 50-78-2
   Pack Size: 200 mg
   Quantity: 3
   Unit Price: INR 12500
   Pharmacopoeia: USP
Payment Terms: Net 30 days
Currency: INR
"""

result = parse_po_with_llm(sample)
import json
print(json.dumps(result, indent=2))