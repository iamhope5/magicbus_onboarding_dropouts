from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import pytesseract
# Path to tesseract executable on this machine (Windows)
# Installed at: C:\Program Files\Tesseract-OCR\tesseract.exe
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
from io import BytesIO
from dateutil import parser as dateparser
import re
import os
import requests
from typing import Any

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def extract_text_from_image(file_bytes: bytes) -> str:
    img = Image.open(BytesIO(file_bytes)).convert("RGB")
    text = pytesseract.image_to_string(img, lang="eng")
    return text


# In-memory storage for last KYC result (single-user/testing)
last_kyc_result: dict | None = None


def load_document_bytes(doc: dict, documents_dir: str) -> bytes | None:
    """Try to obtain document bytes from local documents_dir using fileName,
    or from a `url` field if present. Returns bytes or None.
    """
    # Try local file path first
    file_name = doc.get("fileName")
    if file_name:
        local_path = os.path.join(documents_dir, file_name)
        if os.path.exists(local_path):
            with open(local_path, "rb") as f:
                return f.read()

    # Try URL
    url = doc.get("url")
    if url:
        try:
            resp = requests.get(url, timeout=10)
            resp.raise_for_status()
            return resp.content
        except Exception:
            return None

    return None


def normalize_str(s: str) -> str:
    return re.sub(r"\s+", " ", s.strip()).lower()


def find_dob_in_text(text: str) -> str | None:
    patterns = [
        r"\b(\d{2}/\d{2}/\d{4})\b",
        r"\b(\d{4}-\d{2}-\d{2})\b",
        r"\b(\d{2}-\d{2}-\d{4})\b",
        # Dotted date formats (European / ISO with dots)
        r"\b(\d{2}\.\d{2}\.\d{4})\b",
        r"\b(\d{4}\.\d{2}\.\d{2})\b",
        r"\b(\d{1,2} \w+ \d{4})\b",
        r"\b(\w+ \d{1,2}, \d{4})\b",
    ]
    for p in patterns:
        m = re.search(p, text)
        if m:
            return m.group(1)
    return None


def parse_date(s: str | None):
    if not s:
        return None
    try:
        return dateparser.parse(s, dayfirst=False).date()
    except Exception:
        return None


@app.post("/verify")
async def verify(
    name: str = Form(...),
    dob: str = Form(...),
    address: str = Form(...),
    file: UploadFile = File(...),
):
    """Accepts multipart form data: name, dob, address and one image file (jpeg/png).
    Runs OCR on the uploaded image using Tesseract and checks the fields.
    Returns pass: bool and per-field match details.
    """
    file_bytes = await file.read()
    ocr_text = extract_text_from_image(file_bytes)

    results = {}

    # Name: exact match (case-insensitive, whitespace-normalized)
    if normalize_str(name) in normalize_str(ocr_text):
        results["name"] = {"match": True}
    else:
        results["name"] = {"match": False, "extracted_sample": ocr_text[:300]}

    # DOB: try to find a date in the OCR text and compare dates
    dob_ref = parse_date(dob)
    dob_found_str = find_dob_in_text(ocr_text)
    dob_found = parse_date(dob_found_str)
    if dob_ref and dob_found and dob_ref == dob_found:
        results["dob"] = {"match": True}
    else:
        results["dob"] = {"match": False, "extracted": dob_found_str}

    # Address: whitespace tolerant substring match
    if normalize_str(address) in normalize_str(ocr_text):
        results["address"] = {"match": True}
    else:
        results["address"] = {"match": False, "extracted_sample": ocr_text[:300]}

    overall = all(v.get("match") for v in results.values())

    response = {"pass": overall, "results": results}
    # include OCR text only when failed to help debugging
    if not overall:
        response["ocr_text"] = ocr_text

    return response


@app.get("/start-kyc")
async def start_kyc():
    """Fetch payload from INFO_API_URL (or use embedded sample if not set),
    obtain documents from DOCUMENTS_DIR or URLs, run OCR and matching rules,
    store last result in memory, and return a short summary.
    """
    global last_kyc_result

    INFO_API_URL = os.environ.get("INFO_API_URL")
    DOCUMENTS_DIR = os.environ.get("DOCUMENTS_DIR") or os.path.join(os.getcwd(), "documents")

    # If INFO_API_URL is provided, call it; otherwise use a sample payload.
    if INFO_API_URL:
        try:
            r = requests.get(INFO_API_URL, timeout=10)
            r.raise_for_status()
            payload = r.json()
        except Exception as e:
            return {"error": "failed to fetch info API", "details": str(e)}
    else:
        # Use sample payload from spec when no INFO_API_URL provided
        payload = {
            "applicationId": "MB-20260129-1597",
            "submittedAt": "2026-01-28T23:37:55.836Z",
            "basicDetails": {
                "firstName": "Anu",
                "middleName": "",
                "lastName": "Yadav",
                "dateOfBirth": "2004-06-16",
                "age": 21,
                "gender": "female",
                "phone": "6231458181",
                "email": "ay@gmail.com",
                "addressLine1": "Lucknow",
                "city": "Lucknow",
                "state": "UP",
                "pincode": "400031",
                "skills": "Tailoring",
            },
            "educationDetails": {
                "highestQualification": "uneducated",
                "boardOrUniversity": "",
                "yearOfPassing": "",
                "percentage": "",
                "cgpa": "",
                "major": "",
            },
            "documents": []
        }

    # Prepare expected fields
    basic = payload.get("basicDetails", {})
    # Build expected full name from parts (fallback to fullName)
    if basic.get("fullName"):
        expected_name = basic.get("fullName")
    else:
        name_parts = [basic.get("firstName", ""), basic.get("middleName", ""), basic.get("lastName", "")]
        expected_name = " ".join([p for p in name_parts if p]).strip()
    expected_dob = basic.get("dateOfBirth", "")
    # Compose a reasonable address string to match against
    address_parts = [basic.get("addressLine1"), basic.get("city"), basic.get("state"), basic.get("pincode")]
    expected_address = ", ".join([p for p in address_parts if p])

    documents = payload.get("documents", [])

    # If no documents provided, return a clear status
    if not documents:
        result = {
            "status": "no documents provided",
            "pass": False,
            "failed_fields": ["no documents provided"],
            "details": {},
            "payload": payload,
        }
        last_kyc_result = result
        return {"status": result["status"], "pass": result["pass"]}

    overall_pass = False
    failures: list[str] = []
    per_doc_details: dict[str, Any] = {}

    # Iterate documents (there may be many). We'll accept success if any document
    # matches all required fields (name, dob, address).
    for doc in documents:
        doc_id = doc.get("id") or doc.get("fileName")
        bytes_data = load_document_bytes(doc, DOCUMENTS_DIR)
        if not bytes_data:
            per_doc_details[str(doc_id)] = {"error": "document not found"}
            continue

        ocr_text = extract_text_from_image(bytes_data)

        # perform same checks as /verify
        r = {}
        r_name = normalize_str(expected_name) in normalize_str(ocr_text)
        r["name"] = {"match": r_name}

        dob_ref = parse_date(expected_dob)
        dob_found_str = find_dob_in_text(ocr_text)
        dob_found = parse_date(dob_found_str)
        r_dob = dob_ref and dob_found and dob_ref == dob_found
        r["dob"] = {"match": bool(r_dob), "extracted": dob_found_str}

        r_addr = normalize_str(expected_address) in normalize_str(ocr_text)
        r["address"] = {"match": r_addr}

        per_doc_details[str(doc_id)] = {"results": r, "ocr_text": ocr_text}

        if r_name and r_dob and r_addr:
            overall_pass = True
            matched_doc = doc_id
            break

    # Build result object
    result = {
        "status": "KYC done successfully" if overall_pass else "KYC failed",
        "pass": overall_pass,
        "failed_fields": [] if overall_pass else determine_failed_fields(per_doc_details, expected_name, expected_dob, expected_address),
        "details": per_doc_details,
        "payload": payload,
    }

    last_kyc_result = result
    return {"status": result["status"], "pass": result["pass"]}


def determine_failed_fields(per_doc_details: dict, expected_name: str, expected_dob: str, expected_address: str) -> list:
    # Inspect per_doc_details to produce a human-friendly list of failures
    # We'll look at the first document detail available and compare
    for doc_id, info in per_doc_details.items():
        if info.get("error"):
            return [f"document {doc_id} not available"]
        results = info.get("results", {})
        failed = []
        if not results.get("name", {}).get("match"):
            failed.append(f"Name mismatch (expected: {expected_name})")
        if not results.get("dob", {}).get("match"):
            found = results.get("dob", {}).get("extracted")
            failed.append(f"DOB mismatch (expected: {expected_dob}, found: {found})")
        if not results.get("address", {}).get("match"):
            failed.append(f"Address mismatch (expected contains: {expected_address})")
        return failed
    return ["no documents processed"]


@app.get("/kyc-result")
async def kyc_result():
    """Return the last KYC result (payload + details)."""
    global last_kyc_result
    if not last_kyc_result:
        return {"error": "no kyc result available"}
    return last_kyc_result


@app.get("/verify-sample")
async def verify_sample():
    """Verify using a sample payload and the synthetic image stored in the repo root.
    Useful for a thin frontend that simply triggers verification.
    """
    import os

    sample_name = "John Doe"
    sample_dob = "1990-01-15"
    sample_address = "123 Main St"

    sample_path = os.path.join(os.getcwd(), "synthetic_id.png")
    if not os.path.exists(sample_path):
        return {"error": "sample image not found", "path": sample_path}

    with open(sample_path, "rb") as f:
        file_bytes = f.read()

    ocr_text = extract_text_from_image(file_bytes)

    results = {}
    # Name
    if normalize_str(sample_name) in normalize_str(ocr_text):
        results["name"] = {"match": True}
    else:
        results["name"] = {"match": False, "extracted_sample": ocr_text[:300]}

    # DOB
    dob_ref = parse_date(sample_dob)
    dob_found_str = find_dob_in_text(ocr_text)
    dob_found = parse_date(dob_found_str)
    if dob_ref and dob_found and dob_ref == dob_found:
        results["dob"] = {"match": True}
    else:
        results["dob"] = {"match": False, "extracted": dob_found_str}

    # Address
    if normalize_str(sample_address) in normalize_str(ocr_text):
        results["address"] = {"match": True}
    else:
        results["address"] = {"match": False, "extracted_sample": ocr_text[:300]}

    overall = all(v.get("match") for v in results.values())
    response = {"pass": overall, "results": results}
    if not overall:
        response["ocr_text"] = ocr_text
    return response

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
