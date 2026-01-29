import { Box, Container, Step, StepLabel, Stepper, AppBar, Toolbar, Typography } from "@mui/material";
import { useOnboard } from "../context/OnboardContext";
import { OnboardingForm } from "../components/OnboardingForm/OnboardingForm";
import { DocumentUpload } from "../components/DocumentUpload/DocumentUpload";
import { PreviewConfirm } from "../components/PreviewConfirm/PreviewConfirm";
import { KYCVerification } from "../components/KYCVerification/KYCVerification";

const steps = ["Onboarding form", "Document upload", "Preview & confirmation", "KYC verification"];

export function WorkflowPage() {
  const { step } = useOnboard();

  const renderStep = () => {
    switch (step) {
      case 1:
        return <OnboardingForm />;
      case 2:
        return <DocumentUpload />;
      case 3:
        return <PreviewConfirm />;
      case 4:
        return <KYCVerification />;
      default:
        return <OnboardingForm />;
    }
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
        <Stepper activeStep={step - 1} alternativeLabel sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStep()}
      </Container>
    </Box>
  );
}
