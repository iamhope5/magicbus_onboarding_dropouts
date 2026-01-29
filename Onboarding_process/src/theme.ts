import { createTheme } from "@mui/material/styles";

// Magic Bus inspired palette: mustard yellow and red, NGO-friendly neutrals
export const theme = createTheme({
  palette: {
    primary: {
      main: "#f4b000" // mustard yellow
    },
    secondary: {
      main: "#d7263d" // red
    },
    background: {
      default: "#fffaf0"
    }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          textTransform: "none",
          fontWeight: 600
        }
      }
    }
  },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  }
});

