# Magic Bus Youth Onboarding Platform

A full-stack web application for Magic Bus NGO's youth skilling and job placement programs. This demo application streamlines the onboarding process from initial application to KYC verification.

## Problem Statement

Magic Bus aims to revolutionize youth mobilization for its skilling and job placement programs. Currently, onboarding young people aged 18-25 can take up to 60 days and requires significant manual effort due to fragmented processes. This makes it challenging to identify eligible candidates, maintain consistent screening and engagement, and prevent dropouts during mobilization.

## Solution

This demo web application provides a unified 4-step workflow:

1. **Onboarding Form** - Collect basic and educational details
2. **Document Upload** - Upload marksheets and ID proofs with OCR extraction
3. **Preview & Confirmation** - Review and submit application
4. **KYC Verification** - Automated verification with scoring system

## Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Library**: Material-UI (MUI) with custom NGO color palette
- **Backend**: FastAPI (Python)
- **OCR**: Tesseract.js (client-side)
- **State Management**: React Context API

## Project Structure

```
MagicBus/
├── frontend/              # React frontend application
│   ├── src/
│   │   ├── components/   # UI components (OnboardingForm, DocumentUpload, etc.)
│   │   ├── context/      # React Context for state management
│   │   ├── pages/        # Page components (WorkflowPage)
│   │   ├── utils/        # Utility functions (OCR, payload helpers)
│   │   ├── api.ts        # API client for backend calls
│   │   └── types.ts      # TypeScript type definitions
│   ├── package.json
│   └── vite.config.ts
├── backend/              # FastAPI backend
│   ├── app.py            # Main FastAPI application
│   ├── routes/           # API route handlers
│   ├── services/         # Business logic (KYC service)
│   ├── models.py         # Pydantic models
│   └── requirements.txt
├── data/                 # Demo data files
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- pip (Python package manager)

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Start the FastAPI server:
   ```bash
   uvicorn app:app --reload --port 8000
   ```

   The backend API will be available at `http://localhost:8000`

   API documentation (Swagger UI) will be available at `http://localhost:8000/docs`

## API Endpoints

### POST `/api/kyc/verify`

Accepts an `ApplicationPayload` and returns KYC verification results.

**Request Body:**
```json
{
  "applicationId": "MB-20260129-1234",
  "submittedAt": "2026-01-29T10:00:00.000Z",
  "basicDetails": {
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "2000-05-15",
    "age": 25,
    "gender": "male",
    "phone": "9876543210",
    "email": "john@example.com",
    "addressLine1": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "skills": "Communication, Excel"
  },
  "educationDetails": {
    "highestQualification": "twelfth",
    "boardOrUniversity": "CBSE",
    "yearOfPassing": "2018",
    "percentage": "75"
  },
  "documents": [
    {
      "id": "doc-1",
      "type": "pan_card",
      "fileName": "pan.png",
      "fileSize": 102400
    }
  ]
}
```

**Response:**
```json
{
  "payload": { /* same as request */ },
  "kyc_verification": {
    "flag": true,
    "score": 0.9,
    "reason": "Age within eligible range (18-25); Education qualification: twelfth; ID document (PAN/Aadhar) provided; Marksheet document provided"
  }
}
```

## KYC Verification Logic

The KYC verification uses a scoring system:

- **Age eligibility (18-25)**: +0.4 points
- **Education qualification (>= 10th)**: +0.3 points
- **ID document present (PAN/Aadhar)**: +0.2 points
- **Marksheet document present**: +0.1 points

**Total score >= 0.7 passes KYC verification.**

## Color Palette

The application uses Magic Bus NGO's color scheme:
- **Primary**: Mustard Yellow (#f4b000)
- **Secondary**: Crimson Red (#dc143c)
- **Background**: Light Cream (#fffaf0)

## Features

- ✅ Responsive design (mobile and desktop)
- ✅ Form validation with error messages
- ✅ Document upload with OCR extraction
- ✅ 4-step workflow with progress indicator
- ✅ KYC verification with scoring system
- ✅ Error handling and loading states
- ✅ TypeScript for type safety
- ✅ FastAPI with automatic API documentation

## Development Notes

- The OCR functionality uses Tesseract.js for client-side text extraction
- KYC verification is currently mocked for demo purposes
- All data is stored in-memory (no database persistence)
- The application is optimized for local development

## Future Enhancements

- Database integration for persistent storage
- Real KYC verification with external APIs
- User authentication and session management
- Email notifications
- Admin dashboard for application review
- Analytics and reporting

## License

This is a demo application for Magic Bus NGO.

## Contact

For questions or support, please contact the Magic Bus development team.
