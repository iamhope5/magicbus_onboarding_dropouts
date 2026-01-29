import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Typography
} from "@mui/material";
import { useEffect, useState } from "react";
import type {
  ApplicationPayload,
  BasicDetails,
  EducationDetails,
  HighestQualification,
  UploadedDocument
} from "../types";
import {
  getMockedExtractionForDocument,
  getMockedSubjectsForQualification
} from "../utils/previewPayload";

interface Props {
  basicDetails: BasicDetails;
  educationDetails: EducationDetails;
  documents: UploadedDocument[];
  submittedPayload: ApplicationPayload | null;
  onSubmit: () => void;
}

export function PreviewConfirmation({
  basicDetails,
  educationDetails,
  documents,
  submittedPayload,
  onSubmit
}: Props) {
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    if (submittedPayload && hasSubmitted) {
      downloadJson(submittedPayload);
    }
  }, [submittedPayload, hasSubmitted]);

  const handleSubmit = () => {
    setHasSubmitted(true);
    onSubmit();
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
        Preview & confirmation
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Please review your details and documents before submitting. Once you submit, a JSON payload
        with your application will be generated for the Magic Bus team.
      </Typography>

      {submittedPayload && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Thank you! Your application has been submitted. Your application ID is{" "}
          <strong>{submittedPayload.applicationId}</strong>. A JSON file with your details has been
          downloaded.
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
          disabled={Boolean(submittedPayload)}
        >
          Submit application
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

function downloadJson(payload: ApplicationPayload) {
  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `magic-bus-application-${payload.applicationId}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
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

