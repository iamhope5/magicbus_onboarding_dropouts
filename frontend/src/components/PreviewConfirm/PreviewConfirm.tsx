import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Typography
} from "@mui/material";
import { useState } from "react";
import { useOnboard } from "../../context/OnboardContext";
import { submitApplication } from "../../api";
import type { HighestQualification } from "../../types";
import {
  getMockedExtractionForDocument,
  getMockedSubjectsForQualification
} from "../../utils/previewPayload";

export function PreviewConfirm() {
  const {
    basicDetails,
    educationDetails,
    documents,
    submittedPayload,
    setSubmittedPayload,
    setKycResult,
    nextStep
  } = useOnboard();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Build payload
      const applicationId = generateApplicationId();
      const q = educationDetails.highestQualification;
      const educationForPayload = {
        ...educationDetails
      };
      if (q === "tenth" || q === "twelfth") {
        (educationForPayload as typeof educationForPayload & { mockedSubjects?: Array<{ name: string; score: string }> }).mockedSubjects =
          getMockedSubjectsForQualification(q);
      }
      const documentsForPayload = documents.map((doc) => {
        const mocked = getMockedExtractionForDocument(doc, educationDetails);
        return {
          ...doc,
          extracted: mocked ?? doc.extracted
        };
      });
      const payload = {
        applicationId,
        submittedAt: new Date().toISOString(),
        basicDetails,
        educationDetails: educationForPayload,
        documents: documentsForPayload
      };

      // Submit to backend
      const kycResponse = await submitApplication(payload);
      setSubmittedPayload(payload);
      setKycResult(kycResponse);
      nextStep(); // Move to KYC verification step
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
        Preview & confirmation
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Please review your details and documents before submitting. Once you submit, your application will be sent for KYC verification.
      </Typography>

      {submitError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {submitError}
        </Alert>
      )}

      {submittedPayload && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Thank you! Your application has been submitted. Your application ID is{" "}
          <strong>{submittedPayload.applicationId}</strong>.
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Basic details
              </Typography>
              <Detail label="First name" value={basicDetails.firstName} />
              <Detail label="Middle name" value={basicDetails.middleName} />
              <Detail label="Last name" value={basicDetails.lastName} />
              <Detail label="Date of birth" value={basicDetails.dateOfBirth} />
              <Detail label="Age" value={basicDetails.age ?? ""} />
              <Detail label="Gender" value={basicDetails.gender} />
              <Detail label="Phone" value={basicDetails.phone} />
              <Detail label="Email" value={basicDetails.email} />
              <Detail label="Address" value={basicDetails.addressLine1} />
              <Detail label="City" value={basicDetails.city} />
              <Detail label="State" value={basicDetails.state} />
              <Detail label="Pincode" value={basicDetails.pincode} />
              {(basicDetails.skills ?? "").trim() && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Skills
                  </Typography>
                  <Typography variant="body2">
                    {parseSkills(basicDetails.skills ?? "").join(", ")}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Educational details
              </Typography>
              <Detail
                label="Highest qualification"
                value={labelQualification(educationDetails.highestQualification)}
              />
              {educationDetails.highestQualification !== "uneducated" && (
                <>
                  <Detail label="Board / University" value={educationDetails.boardOrUniversity} />
                  <Detail label="Year of passing" value={educationDetails.yearOfPassing} />
                </>
              )}

              {(educationDetails.highestQualification === "tenth" ||
                educationDetails.highestQualification === "twelfth") && (
                <>
                  <Detail label="Percentage" value={educationDetails.percentage ?? ""} />
                  <Typography variant="subtitle2" sx={{ mt: 1 }}>
                    Subjects & mocked scores
                  </Typography>
                  {getMockedSubjectsForQualification(educationDetails.highestQualification).map((s) => (
                    <Detail key={s.name} label={s.name} value={s.score} />
                  ))}
                </>
              )}

              {(educationDetails.highestQualification === "graduation" ||
                educationDetails.highestQualification === "post_graduation") && (
                <>
                  <Detail label="CGPA" value={educationDetails.cgpa ?? ""} />
                  <Detail label="Major" value={educationDetails.major ?? ""} />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Documents
              </Typography>
              {documents.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No documents uploaded yet.
                </Typography>
              )}
              {documents.map((doc) => {
                const extracted = getMockedExtractionForDocument(doc, educationDetails);
                return (
                  <Box key={doc.id} sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2">{doc.fileName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Type: {doc.type} · {(doc.fileSize / 1024).toFixed(1)} KB
                    </Typography>
                    {extracted && (
                      <Box sx={{ mt: 0.5 }}>
                        {extracted.subjectScores && extracted.subjectScores.length > 0 ? (
                          extracted.subjectScores.map((s) => (
                            <Typography key={s.name} variant="body2">
                              {s.name}: {s.score}
                            </Typography>
                          ))
                        ) : (
                          <Typography variant="body2">
                            Subjects: {extracted.subjects.join(", ")}
                          </Typography>
                        )}
                        {extracted.percentage !== undefined && (
                          <Typography variant="body2">
                            Percentage: {extracted.percentage}%
                          </Typography>
                        )}
                        {extracted.finalGrade && (
                          <Typography variant="body2">
                            Final grade: {extracted.finalGrade}
                          </Typography>
                        )}
                        {extracted.cgpa != null && (
                          <Typography variant="body2">CGPA: {extracted.cgpa}</Typography>
                        )}
                        {extracted.major && (
                          <Typography variant="body2">Major: {extracted.major}</Typography>
                        )}
                      </Box>
                    )}
                  </Box>
                );
              })}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={isSubmitting || Boolean(submittedPayload)}
          startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
        >
          {isSubmitting ? "Submitting..." : "Submit application"}
        </Button>
      </Box>
    </Box>
  );
}

interface DetailProps {
  label: string;
  value: string | number | null;
}

function Detail({ label, value }: DetailProps) {
  return (
    <Box sx={{ mb: 0.75 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2">{String(value ?? "")}</Typography>
    </Box>
  );
}

function labelQualification(q: HighestQualification): string {
  switch (q) {
    case "uneducated":
      return "Uneducated";
    case "tenth":
      return "10th";
    case "twelfth":
      return "12th";
    case "graduation":
      return "Graduation";
    case "post_graduation":
      return "Post-graduation";
    default:
      return "";
  }
}

function parseSkills(skills: string): string[] {
  if (!skills.trim()) return [];
  return skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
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
