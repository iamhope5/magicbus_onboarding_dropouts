KYC Minimal App

This repository contains a minimal KYC verification demo with:
- Backend: FastAPI + Tesseract OCR
- Frontend: React (Vite) single-screen app

Overview
- The frontend sends a multipart form with `name`, `dob`, `address`, and an image file (JPEG/PNG) to the backend `/verify` endpoint.
- The backend runs OCR using Tesseract (`pytesseract`) and attempts to locate and match the provided fields.

Quick start (Windows)
1. Install Tesseract OCR (required):
   - Download the Windows installer from https://github.com/tesseract-ocr/tesseract or https://digi.bib.uni-mannheim.de/tesseract/ and install.
   - Ensure the `tesseract.exe` is on your PATH.

2. Backend: create and activate a virtual environment, install Python deps:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
```

3. Run the backend:

```powershell
# from repo root
uvicorn backend.app.main:app --reload
```

4. Frontend:

```powershell
cd frontend
npm install
npm run dev
```

5. Open the frontend URL printed by Vite (usually `http://localhost:5173`) and test the KYC flow.

Notes
- This demo uses local Tesseract; if Tesseract isn't in PATH, set `pytesseract.pytesseract.tesseract_cmd` in `backend/app/main.py` to the full path of `tesseract.exe`.
- OCR accuracy depends on image quality; we do no preprocessing here per your request.

If you want, I can:
- Add example synthetic test images and sample payloads.
- Add unit tests for the backend matcher logic.
- Package both services into a single startup script.
