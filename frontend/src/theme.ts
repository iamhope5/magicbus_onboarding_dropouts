import { createTheme } from "@mui/material/styles";

// Magic Bus NGO color palette: mustard yellow (primary) and crimson red (accent)
export const theme = createTheme({
  palette: {
    primary: {
      main: "#f4b000", // mustard yellow
      contrastText: "#000"
    },
    secondary: {
      main: "#dc143c" // crimson red
    },
    background: {
      default: "#fffaf0" // light cream
    }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: "none",
          fontWeight: 600,
          padding: "10px 24px"
        }
      }
    },
    MuiStepper: {
      styleOverrides: {
        root: {
          padding: "24px 0"
        }
      }
    }
  },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h5: {
      fontWeight: 700
    },
    h6: {
      fontWeight: 600
    }
  }
});
