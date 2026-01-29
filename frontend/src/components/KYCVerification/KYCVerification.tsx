import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Typography
} from "@mui/material";
import { CheckCircle, Cancel } from "@mui/icons-material";
import { useOnboard } from "../../context/OnboardContext";

export function KYCVerification() {
  const { kycResult, submittedPayload } = useOnboard();

  if (!kycResult) {
    return (
      <Box>
        <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
          KYC Verification
        </Typography>
        <Alert severity="info">
          Please complete the previous steps and submit your application to proceed with KYC verification.
        </Alert>
      </Box>
    );
  }

  const { kyc_verification } = kycResult;
  const isApproved = kyc_verification.flag;

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
        KYC Verification
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Your application has been processed. Review the verification results below.
      </Typography>

      <Card
        variant="outlined"
        sx={{
          mb: 3,
          borderColor: isApproved ? "success.main" : "error.main",
          borderWidth: 2
        }}
      >
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            {isApproved ? (
              <CheckCircle sx={{ color: "success.main", fontSize: 40, mr: 2 }} />
            ) : (
              <Cancel sx={{ color: "error.main", fontSize: 40, mr: 2 }} />
            )}
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ mb: 0.5 }}>
                {isApproved ? "KYC Approved" : "KYC Pending Review"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Application ID: {submittedPayload?.applicationId || "N/A"}
              </Typography>
            </Box>
            <Chip
              label={isApproved ? "Verified" : "Pending"}
              color={isApproved ? "success" : "warning"}
              sx={{ fontWeight: 600 }}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Verification Score: {(kyc_verification.score * 100).toFixed(0)}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={kyc_verification.score * 100}
              color={isApproved ? "success" : "warning"}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>

          <Box sx={{ mt: 2, p: 2, bgcolor: "background.default", borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Verification Reason:
            </Typography>
            <Typography variant="body2">{kyc_verification.reason}</Typography>
          </Box>
        </CardContent>
      </Card>

      {isApproved && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Congratulations! Your application has been verified. The Magic Bus team will contact you soon regarding next steps.
        </Alert>
      )}

      {!isApproved && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Your application requires additional review. Please ensure all documents are clear and information is accurate. Our team will contact you if further details are needed.
        </Alert>
      )}

      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Application Summary
        </Typography>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="body2" sx={{ fontFamily: "monospace", whiteSpace: "pre-wrap", fontSize: "0.875rem" }}>
              {JSON.stringify(kycResult.payload, null, 2)}
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
