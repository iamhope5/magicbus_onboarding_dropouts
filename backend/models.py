from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Literal
from datetime import datetime


class BasicDetails(BaseModel):
    firstName: str
    middleName: str = ""
    lastName: str
    dateOfBirth: str
    age: Optional[int] = None
    gender: Literal["male", "female", "other", "prefer_not_to_say", ""] = ""
    phone: str = Field(..., pattern=r"^\d{10}$")
    email: EmailStr
    addressLine1: str
    city: str
    state: str
    pincode: str = Field(..., pattern=r"^\d{6}$")
    skills: str = ""


class MockedSubject(BaseModel):
    name: str
    score: str


class EducationDetails(BaseModel):
    highestQualification: Literal["uneducated", "tenth", "twelfth", "graduation", "post_graduation", ""] = ""
    boardOrUniversity: str = ""
    yearOfPassing: str = ""
    percentage: Optional[str] = None
    cgpa: Optional[str] = None
    major: Optional[str] = None
    mockedSubjects: Optional[List[MockedSubject]] = None


class SubjectScore(BaseModel):
    name: str
    score: str


class ExtractedMarks(BaseModel):
    subjects: List[str]
    subjectScores: Optional[List[SubjectScore]] = None
    totalMarks: Optional[int] = None
    percentage: Optional[float] = None
    finalGrade: Optional[str] = None
    cgpa: Optional[str] = None
    major: Optional[str] = None


class UploadedDocument(BaseModel):
    id: str
    type: Literal[
        "tenth_marksheet",
        "twelfth_marksheet",
        "graduation_marksheet",
        "post_graduation_marksheet",
        "pan_card",
        "aadhar_card",
        "other"
    ]
    fileName: str
    fileSize: int
    extracted: Optional[ExtractedMarks] = None


class ApplicationPayload(BaseModel):
    applicationId: str
    submittedAt: str
    basicDetails: BasicDetails
    educationDetails: EducationDetails
    documents: List[UploadedDocument]


class KycVerification(BaseModel):
    flag: bool
    score: float = Field(..., ge=0.0, le=1.0)
    reason: str


class KycResponse(BaseModel):
    payload: ApplicationPayload
    kyc_verification: KycVerification
