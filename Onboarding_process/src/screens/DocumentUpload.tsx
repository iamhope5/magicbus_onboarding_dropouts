import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  LinearProgress,
  MenuItem,
  TextField,
  Typography
} from "@mui/material";
import { useState, type ChangeEvent } from "react";
import { v4 as uuidv4 } from "uuid";
import type { DocumentType, UploadedDocument } from "../types";
import { extractFromImage } from "../utils/ocr";

interface Props {
  documents: UploadedDocument[];
  onAddOrUpdate: (doc: UploadedDocument) => void;
  onClearType: (type: DocumentType) => void;
  onBack: () => void;
  onNext: () => void;
}

const documentTypeLabels: Record<DocumentType, string> = {
  tenth_marksheet: "10th marksheet",
  twelfth_marksheet: "12th marksheet",
  graduation_marksheet: "Graduation marksheet",
  post_graduation_marksheet: "Post-graduation marksheet",
  pan_card: "Pan Card",
  aadhar_card: "Aadhar Card",
  other: "Other"
};

export function DocumentUpload({
  documents,
  onAddOrUpdate,
  onClearType,
  onBack,
  onNext
}: Props) {
  const [selectedType, setSelectedType] = useState<DocumentType>("tenth_marksheet");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!file.type.includes("png")) {
      setError("Please upload a PNG image file.");
      return;
    }

    setIsProcessing(true);
    try {
      const extracted = await extractFromImage(file, selectedType);
      const doc: UploadedDocument = {
        id: uuidv4(),
        type: selectedType,
        fileName: file.name,
        fileSize: file.size,
        extracted
      };
      onAddOrUpdate(doc);
    } catch {
      setError("Something went wrong while processing the document. Please try again.");
    } finally {
      setIsProcessing(false);
      // allow re-upload of the same file
      event.target.value = "";
    }
  };

  const handleNext = () => {
    onNext();
  };

  const docsByType = (type: DocumentType) => documents.filter((d) => d.type === type);

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
        Document upload
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Upload clear photos of your marksheets and ID proofs (PNG format). We will automatically
        read your marks and subjects.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {isProcessing && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Reading your document, please wait…
          </Typography>
          <LinearProgress />
        </Box>
      )}

      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardHeader title="Upload documents" />
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6}>
              <TextField
                label="Document type"
                select
                fullWidth
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as DocumentType)}
              >
                {(Object.keys(documentTypeLabels) as DocumentType[]).map((type) => (
                  <MenuItem key={type} value={type}>
                    {documentTypeLabels[type]}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button variant="contained" component="label" fullWidth disabled={isProcessing}>
                Choose PNG file
                <input
                  type="file"
                  accept="image/png"
                  hidden
                  onChange={handleFileChange}
                />
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        {(Object.keys(documentTypeLabels) as DocumentType[]).map((type) => {
          const docs = docsByType(type);
          if (!docs.length) return null;
          return (
            <Grid item xs={12} md={6} key={type}>
              <Card variant="outlined">
                <CardHeader
                  title={documentTypeLabels[type]}
                  action={
                    <Button
                      size="small"
                      color="secondary"
                      onClick={() => onClearType(type)}
                    >
                      Clear
                    </Button>
                  }
                />
                <CardContent>
                  {docs.map((doc) => (
                    <Box key={doc.id} sx={{ mb: 2 }}>
                      <Typography variant="subtitle2">{doc.fileName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {(doc.fileSize / 1024).toFixed(1)} KB
                      </Typography>
                      {doc.extracted && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="body2">
                            Subjects: {doc.extracted.subjects.join(", ")}
                          </Typography>
                          {doc.extracted.percentage !== undefined && (
                            <Typography variant="body2">
                              Percentage: {doc.extracted.percentage}%
                            </Typography>
                          )}
                          {doc.extracted.finalGrade && (
                            <Typography variant="body2">
                              Final grade: {doc.extracted.finalGrade}
                            </Typography>
                          )}
                        </Box>
                      )}
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 4 }}>
        <Button variant="outlined" onClick={onBack}>
          Back
        </Button>
        <Button variant="contained" color="primary" onClick={handleNext}>
          Next: Preview & confirm
        </Button>
      </Box>
    </Box>
  );
}

