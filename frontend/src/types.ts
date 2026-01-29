export type Gender = "male" | "female" | "other" | "prefer_not_to_say";

export interface BasicDetails {
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string; // ISO date string
  age: number | null;
  gender: Gender | "";
  phone: string;
  email: string;
  addressLine1: string;
  city: string;
  state: string;
  pincode: string;
  skills: string; // comma-separated
}

export type HighestQualification =
  | "uneducated"
  | "tenth"
  | "twelfth"
  | "graduation"
  | "post_graduation"
  | "";

export interface EducationDetails {
  highestQualification: HighestQualification;
  boardOrUniversity: string;
  yearOfPassing: string;
  percentage?: string; // for 10th/12th
  cgpa?: string; // for graduation/post-graduation
  major?: string; // for graduation/post-graduation
}

/** Used in payload only: mocked subjects (10th/12th) as shown in preview */
export interface MockedSubject {
  name: string;
  score: string;
}

export type DocumentType =
  | "tenth_marksheet"
  | "twelfth_marksheet"
  | "graduation_marksheet"
  | "post_graduation_marksheet"
  | "pan_card"
  | "aadhar_card"
  | "other";

export interface SubjectScore {
  name: string;
  score: string;
}

export interface ExtractedMarks {
  subjects: string[];
  subjectScores?: SubjectScore[];
  totalMarks?: number;
  percentage?: number;
  finalGrade?: string;
  cgpa?: string;
  major?: string;
}

export interface UploadedDocument {
  id: string;
  type: DocumentType;
  fileName: string;
  fileSize: number;
  extracted?: ExtractedMarks;
}

export interface ApplicationPayload {
  applicationId: string;
  submittedAt: string;
  basicDetails: BasicDetails;
  educationDetails: EducationDetails & { mockedSubjects?: MockedSubject[] };
  documents: UploadedDocument[];
}

export interface KycVerification {
  flag: boolean;
  score: number;
  reason: string;
}

export interface KycResponse {
  payload: ApplicationPayload;
  kyc_verification: KycVerification;
}
