import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()

# SMTP Configuration
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")

def send_approval_email(po_number: str, organization_name: str, to_email: str = "cosmic@yopmail.com"):
    """
    Connects to the internet via SMTP to send a real email when a PO is approved.
    """
    if not SMTP_USERNAME or not SMTP_PASSWORD:
        print("⚠️ WARNING: SMTP_USERNAME or SMTP_PASSWORD not found in .env. Skipping real email send.")
        print(f"📧 SIMULATED ONLY -> EMAIL TO {to_email}: PO #{po_number} from {organization_name} APPROVED.")
        return False
        
    try:
        # 1. Construct the email
        msg = MIMEMultipart()
        msg['From'] = SMTP_USERNAME
        msg['To'] = to_email
        msg['Subject'] = f"PO #{po_number} Approved ({organization_name})"
        
        body = f"Hello,\n\nPurchase Order #{po_number} from {organization_name} has been successfully parsed and approved by the Neural Extraction Engine.\n\nAll security and compliance checks have passed.\n\nChromachemie AI Agent"
        msg.attach(MIMEText(body, 'plain'))
        
        # 2. Connect to the SMTP server and send
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(SMTP_USERNAME, SMTP_PASSWORD)
        text = msg.as_string()
        server.sendmail(SMTP_USERNAME, to_email, text)
        server.quit()
        
        print(f"✅ REAL EMAIL SENT TO {to_email}: PO #{po_number} (SMTP Success)")
        return True
    except Exception as e:
        print(f"❌ FAILED TO SEND EMAIL: {e}")
        return False
