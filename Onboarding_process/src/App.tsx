import { useMemo, useState } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import {
  AppBar,
  Box,
  Container,
  Step,
  StepLabel,
  Stepper,
  Toolbar,
  Typography
} from "@mui/material";
import type {
  ApplicationPayload,
  BasicDetails,
  DocumentType,
  EducationDetails,
  UploadedDocument
} from "./types";
import { OnboardingForm } from "./screens/OnboardingForm";
import { DocumentUpload } from "./screens/DocumentUpload";
import { PreviewConfirmation } from "./screens/PreviewConfirmation";
import {
  getMockedExtractionForDocument,
  getMockedSubjectsForQualification
} from "./utils/previewPayload";

const steps = ["Onboarding form", "Document upload", "Preview & confirmation"];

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

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [basicDetails, setBasicDetails] = useState<BasicDetails>(initialBasic);
  const [educationDetails, setEducationDetails] = useState<EducationDetails>(initialEducation);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [submittedPayload, setSubmittedPayload] = useState<ApplicationPayload | null>(null);

  const activeStep = useMemo(() => {
    if (location.pathname.startsWith("/upload")) return 1;
    if (location.pathname.startsWith("/preview")) return 2;
    return 0;
  }, [location.pathname]);

  const handleAddOrUpdateDocument = (doc: UploadedDocument) => {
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

  const handleClearDocumentsOfType = (type: DocumentType) => {
    setDocuments((prev) => prev.filter((d) => d.type !== type));
  };

  const handleSubmit = () => {
    const applicationId = generateApplicationId();
    const q = educationDetails.highestQualification;
    const educationForPayload: EducationDetails & { mockedSubjects?: { name: string; score: string }[] } = {
      ...educationDetails
    };
    if (q === "tenth" || q === "twelfth") {
      educationForPayload.mockedSubjects = getMockedSubjectsForQualification(q);
    }
    const documentsForPayload: UploadedDocument[] = documents.map((doc) => {
      const mocked = getMockedExtractionForDocument(doc, educationDetails);
      return {
        ...doc,
        extracted: mocked ?? doc.extracted
      };
    });
    const payload: ApplicationPayload = {
      applicationId,
      submittedAt: new Date().toISOString(),
      basicDetails,
      educationDetails: educationForPayload,
      documents: documentsForPayload
    };
    setSubmittedPayload(payload);
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="static" color="primary" enableColorOnDark>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Magic Bus Youth Onboarding
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Routes>
          <Route
            path="/"
            element={
              <OnboardingForm
                value={basicDetails}
                education={educationDetails}
                onChange={setBasicDetails}
                onEducationChange={setEducationDetails}
                onNext={() => navigate("/upload")}
              />
            }
          />
          <Route
            path="/upload"
            element={
              <DocumentUpload
                documents={documents}
                onAddOrUpdate={handleAddOrUpdateDocument}
                onClearType={handleClearDocumentsOfType}
                onBack={() => navigate("/")}
                onNext={() => navigate("/preview")}
              />
            }
          />
          <Route
            path="/preview"
            element={
              <PreviewConfirmation
                basicDetails={basicDetails}
                educationDetails={educationDetails}
                documents={documents}
                submittedPayload={submittedPayload}
                onSubmit={handleSubmit}
              />
            }
          />
        </Routes>
      </Container>
    </Box>
  );
}

function generateApplicationId(): string {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("");
  const randomPart = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `MB-${datePart}-${randomPart}`;
}

