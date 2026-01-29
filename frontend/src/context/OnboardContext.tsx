import { createContext, useContext, useState, ReactNode } from "react";
import type {
  ApplicationPayload,
  BasicDetails,
  DocumentType,
  EducationDetails,
  KycResponse,
  UploadedDocument
} from "../types";

interface OnboardContextType {
  // State
  step: number;
  basicDetails: BasicDetails;
  educationDetails: EducationDetails;
  documents: UploadedDocument[];
  submittedPayload: ApplicationPayload | null;
  kycResult: KycResponse | null;
  // Actions
  updateBasicDetails: (details: BasicDetails) => void;
  updateEducationDetails: (details: EducationDetails) => void;
  addOrUpdateDocument: (doc: UploadedDocument) => void;
  clearDocumentsByType: (type: DocumentType) => void;
  setSubmittedPayload: (payload: ApplicationPayload) => void;
  setKycResult: (result: KycResponse) => void;
  goToStep: (step: number) => void;
  nextStep: () => void;
  previousStep: () => void;
}

const OnboardContext = createContext<OnboardContextType | undefined>(undefined);

const initialBasic: BasicDetails = {
  firstName: "",
  middleName: "",
  lastName: "",
  dateOfBirth: "",
  age: null,
  gender: "",
  phone: "",
  email: "",
  addressLine1: "",
  city: "",
  state: "",
  pincode: "",
  skills: ""
};

const initialEducation: EducationDetails = {
  highestQualification: "",
  boardOrUniversity: "",
  yearOfPassing: "",
  percentage: "",
  cgpa: "",
  major: ""
};

export function OnboardProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(1);
  const [basicDetails, setBasicDetails] = useState<BasicDetails>(initialBasic);
  const [educationDetails, setEducationDetails] = useState<EducationDetails>(initialEducation);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [submittedPayload, setSubmittedPayload] = useState<ApplicationPayload | null>(null);
  const [kycResult, setKycResult] = useState<KycResponse | null>(null);

  const updateBasicDetails = (details: BasicDetails) => {
    setBasicDetails(details);
  };

  const updateEducationDetails = (details: EducationDetails) => {
    setEducationDetails(details);
  };

  const addOrUpdateDocument = (doc: UploadedDocument) => {
    setDocuments((prev) => {
      const existingIndex = prev.findIndex((d) => d.id === doc.id);
      if (existingIndex >= 0) {
        const copy = [...prev];
        copy[existingIndex] = doc;
        return copy;
      }
      return [...prev, doc];
    });
  };

  const clearDocumentsByType = (type: DocumentType) => {
    setDocuments((prev) => prev.filter((d) => d.type !== type));
  };

  const goToStep = (newStep: number) => {
    if (newStep >= 1 && newStep <= 4) {
      setStep(newStep);
    }
  };

  const nextStep = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const previousStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  return (
    <OnboardContext.Provider
      value={{
        step,
        basicDetails,
        educationDetails,
        documents,
        submittedPayload,
        kycResult,
        updateBasicDetails,
        updateEducationDetails,
        addOrUpdateDocument,
        clearDocumentsByType,
        setSubmittedPayload,
        setKycResult,
        goToStep,
        nextStep,
        previousStep
      }}
    >
      {children}
    </OnboardContext.Provider>
  );
}

export function useOnboard() {
  const context = useContext(OnboardContext);
  if (context === undefined) {
    throw new Error("useOnboard must be used within an OnboardProvider");
  }
  return context;
}
