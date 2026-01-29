from typing import List
import sys
from pathlib import Path

# Add parent directory to path for imports
backend_dir = Path(__file__).parent.parent
sys.path.insert(0, str(backend_dir))

from models import ApplicationPayload, KycVerification, UploadedDocument


def run_kyc(payload: ApplicationPayload) -> KycVerification:
    """
    Mocked KYC verification logic.
    Returns a verification result based on:
    - Age eligibility (18-25): +0.4
    - Education qualification (>= 10th): +0.3
    - ID document present (PAN/Aadhar): +0.2
    - Marksheet document present: +0.1
    
    Total score >= 0.7 passes KYC.
    """
    score = 0.0
    reasons = []

    basic = payload.basicDetails
    education = payload.educationDetails
    documents = payload.documents

    # Age check (18-25)
    if basic.age is not None and 18 <= basic.age <= 25:
        score += 0.4
        reasons.append("Age within eligible range (18-25)")
    else:
        reasons.append("Age outside eligible range")

    # Education qualification check
    if education.highestQualification in ["tenth", "twelfth", "graduation", "post_graduation"]:
        score += 0.3
        reasons.append(f"Education qualification: {education.highestQualification}")
    elif education.highestQualification == "uneducated":
        reasons.append("Education qualification below minimum requirement")
    else:
        reasons.append("Education qualification not specified")

    # ID document check (PAN or Aadhar)
    has_id_doc = any(
        doc.type in ["pan_card", "aadhar_card"] for doc in documents
    )
    if has_id_doc:
        score += 0.2
        reasons.append("ID document (PAN/Aadhar) provided")
    else:
        reasons.append("ID document (PAN/Aadhar) not provided")

    # Marksheet document check
    marksheet_types = ["tenth_marksheet", "twelfth_marksheet", "graduation_marksheet", "post_graduation_marksheet"]
    has_marksheet = any(doc.type in marksheet_types for doc in documents)
    if has_marksheet:
        score += 0.1
        reasons.append("Marksheet document provided")
    else:
        reasons.append("Marksheet document not provided")

    # Ensure score doesn't exceed 1.0
    score = min(score, 1.0)

    # Determine flag
    flag = score >= 0.7

    reason_text = "; ".join(reasons)

    return KycVerification(
        flag=flag,
        score=round(score, 2),
        reason=reason_text
    )
