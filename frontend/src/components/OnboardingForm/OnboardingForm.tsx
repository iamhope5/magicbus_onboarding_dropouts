import {
  Alert,
  Box,
  Button,
  Grid,
  MenuItem,
  TextField,
  Typography
} from "@mui/material";
import { useMemo, useState, type ChangeEvent } from "react";
import { useOnboard } from "../../context/OnboardContext";
import type { BasicDetails, EducationDetails, Gender, HighestQualification } from "../../types";

export function OnboardingForm() {
  const { basicDetails, educationDetails, updateBasicDetails, updateEducationDetails, nextStep } = useOnboard();
  const [touched, setTouched] = useState(false);

  const errors = useMemo(() => validate(basicDetails, educationDetails), [basicDetails, educationDetails]);
  const hasErrors = Object.keys(errors).length > 0;

  const handleBasicChange =
    (field: keyof typeof basicDetails) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = { ...basicDetails, [field]: event.target.value };

      if (field === "dateOfBirth") {
        const age = calculateAge(event.target.value);
        next.age = Number.isFinite(age) ? age : null;
      }

      updateBasicDetails(next);
    };

  const handleEducationChange =
    (field: keyof typeof educationDetails) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = { ...educationDetails, [field]: event.target.value };
      updateEducationDetails(next);
    };

  const handleHighestQualificationChange = (event: ChangeEvent<HTMLInputElement>) => {
    const q = event.target.value as HighestQualification;
    const next = {
      ...educationDetails,
      highestQualification: q
    };

    // Clear fields based on selected qualification
    if (q === "uneducated") {
      next.boardOrUniversity = "";
      next.yearOfPassing = "";
      next.percentage = "";
      next.cgpa = "";
      next.major = "";
    } else if (q === "tenth" || q === "twelfth") {
      next.cgpa = "";
      next.major = "";
    } else if (q === "graduation" || q === "post_graduation") {
      next.percentage = "";
    }

    updateEducationDetails(next);
  };

  const handleGenderChange = (event: ChangeEvent<HTMLInputElement>) => {
    updateBasicDetails({ ...basicDetails, gender: event.target.value as Gender | "" });
  };

  const handleNext = () => {
    setTouched(true);
    if (!hasErrors) {
      nextStep();
    }
  };

  const showEligibilityWarning =
    touched &&
    (basicDetails.age === null || basicDetails.age < 18 || basicDetails.age > 25 || !meetsEducationCriteria(educationDetails));

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
        Onboarding form
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Please share your basic and educational details. Fields marked * are required.
      </Typography>

      {showEligibilityWarning && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          This programme is designed for youth aged 18–25 with minimum education criteria. Please
          review your age and education details.
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField
            label="First name"
            value={basicDetails.firstName}
            onChange={handleBasicChange("firstName")}
            fullWidth
            required
            error={touched && Boolean(errors.firstName)}
            helperText={touched && errors.firstName}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="Middle name"
            value={basicDetails.middleName}
            onChange={handleBasicChange("middleName")}
            fullWidth
            error={touched && Boolean(errors.middleName)}
            helperText={touched && errors.middleName}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="Last name"
            value={basicDetails.lastName}
            onChange={handleBasicChange("lastName")}
            fullWidth
            required
            error={touched && Boolean(errors.lastName)}
            helperText={touched && errors.lastName}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Date of birth"
            type="date"
            value={basicDetails.dateOfBirth}
            onChange={handleBasicChange("dateOfBirth")}
            fullWidth
            required
            InputLabelProps={{ shrink: true }}
            error={touched && Boolean(errors.dateOfBirth)}
            helperText={touched && errors.dateOfBirth}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Age"
            value={basicDetails.age ?? ""}
            fullWidth
            InputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Gender"
            select
            value={basicDetails.gender}
            onChange={handleGenderChange}
            fullWidth
            required
            error={touched && Boolean(errors.gender)}
            helperText={touched && errors.gender}
          >
            <MenuItem value="male">Male</MenuItem>
            <MenuItem value="female">Female</MenuItem>
            <MenuItem value="other">Other</MenuItem>
            <MenuItem value="prefer_not_to_say">Prefer not to say</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Phone number"
            value={basicDetails.phone}
            onChange={handleBasicChange("phone")}
            fullWidth
            required
            error={touched && Boolean(errors.phone)}
            helperText={touched && errors.phone}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Email"
            value={basicDetails.email}
            onChange={handleBasicChange("email")}
            fullWidth
            required
            error={touched && Boolean(errors.email)}
            helperText={touched && errors.email}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Address line"
            value={basicDetails.addressLine1}
            onChange={handleBasicChange("addressLine1")}
            fullWidth
            required
            error={touched && Boolean(errors.addressLine1)}
            helperText={touched && errors.addressLine1}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="City"
            value={basicDetails.city}
            onChange={handleBasicChange("city")}
            fullWidth
            required
            error={touched && Boolean(errors.city)}
            helperText={touched && errors.city}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="State"
            value={basicDetails.state}
            onChange={handleBasicChange("state")}
            fullWidth
            required
            error={touched && Boolean(errors.state)}
            helperText={touched && errors.state}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            label="Pincode"
            value={basicDetails.pincode}
            onChange={handleBasicChange("pincode")}
            fullWidth
            required
            error={touched && Boolean(errors.pincode)}
            helperText={touched && errors.pincode}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Skills"
            value={basicDetails.skills}
            onChange={handleBasicChange("skills")}
            fullWidth
            placeholder="e.g. Excel, Communication, Python"
            helperText="Comma-separated list of skills"
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="h6" sx={{ mt: 1, mb: 1.5 }}>
            Educational details
          </Typography>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            label="Highest qualification"
            select
            value={educationDetails.highestQualification}
            onChange={handleHighestQualificationChange}
            fullWidth
            required
            error={touched && Boolean(errors.highestQualification)}
            helperText={touched && errors.highestQualification}
          >
            <MenuItem value="uneducated">Uneducated</MenuItem>
            <MenuItem value="tenth">10th</MenuItem>
            <MenuItem value="twelfth">12th</MenuItem>
            <MenuItem value="graduation">Graduation</MenuItem>
            <MenuItem value="post_graduation">Post-graduation</MenuItem>
          </TextField>
        </Grid>
        {educationDetails.highestQualification !== "uneducated" && (
          <>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Board / University"
                value={educationDetails.boardOrUniversity}
                onChange={handleEducationChange("boardOrUniversity")}
                fullWidth
                required
                error={touched && Boolean(errors.boardOrUniversity)}
                helperText={touched && errors.boardOrUniversity}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Year of passing"
                select
                value={educationDetails.yearOfPassing}
                onChange={handleEducationChange("yearOfPassing")}
                fullWidth
                required
                error={touched && Boolean(errors.yearOfPassing)}
                helperText={touched && errors.yearOfPassing}
              >
                {yearOptions().map((year) => (
                  <MenuItem key={year} value={String(year)}>
                    {year}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </>
        )}

        {(educationDetails.highestQualification === "tenth" || educationDetails.highestQualification === "twelfth") && (
          <Grid item xs={12} sm={8}>
            <TextField
              label="Percentage"
              value={educationDetails.percentage ?? ""}
              onChange={handleEducationChange("percentage")}
              fullWidth
              required
              error={touched && Boolean(errors.percentage)}
              helperText={touched && errors.percentage}
            />
          </Grid>
        )}

        {(educationDetails.highestQualification === "graduation" ||
          educationDetails.highestQualification === "post_graduation") && (
          <>
            <Grid item xs={12} sm={4}>
              <TextField
                label="CGPA"
                value={educationDetails.cgpa ?? ""}
                onChange={handleEducationChange("cgpa")}
                fullWidth
                required
                error={touched && Boolean(errors.cgpa)}
                helperText={touched && errors.cgpa}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Major"
                value={educationDetails.major ?? ""}
                onChange={handleEducationChange("major")}
                fullWidth
                required
                error={touched && Boolean(errors.major)}
                helperText={touched && errors.major}
              />
            </Grid>
          </>
        )}
      </Grid>

      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4 }}>
        <Button variant="contained" color="primary" onClick={handleNext}>
          Next: Document upload
        </Button>
      </Box>
    </Box>
  );
}

function calculateAge(dateString: string): number | null {
  if (!dateString) return null;
  const dob = new Date(dateString);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

function meetsEducationCriteria(education: EducationDetails): boolean {
  return education.highestQualification !== "uneducated" && education.highestQualification !== "";
}

type ValidationErrors = Partial<Record<string, string>>;

function validate(basic: BasicDetails, education: EducationDetails): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!basic.firstName.trim()) errors.firstName = "First name is required.";
  if (!basic.lastName.trim()) errors.lastName = "Last name is required.";
  if (!basic.dateOfBirth) errors.dateOfBirth = "Date of birth is required.";
  if (!basic.gender) errors.gender = "Please select your gender.";
  if (!basic.phone.match(/^\d{10}$/)) errors.phone = "Enter a valid 10-digit phone number.";
  if (!basic.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errors.email = "Enter a valid email address.";
  if (!basic.addressLine1.trim()) errors.addressLine1 = "Address is required.";
  if (!basic.city.trim()) errors.city = "City is required.";
  if (!basic.state.trim()) errors.state = "State is required.";
  if (!basic.pincode.match(/^\d{6}$/)) errors.pincode = "Enter a valid 6-digit pincode.";

  if (!education.highestQualification) {
    errors.highestQualification = "Highest qualification is required.";
  }
  if (education.highestQualification !== "uneducated") {
    if (!education.boardOrUniversity.trim()) {
      errors.boardOrUniversity = "Board / University is required.";
    }
    if (!education.yearOfPassing) errors.yearOfPassing = "Year of passing is required.";
  }

  if (education.highestQualification === "tenth" || education.highestQualification === "twelfth") {
    if (!education.percentage?.trim()) errors.percentage = "Percentage is required.";
    const pct = Number(education.percentage);
    if (education.percentage && (Number.isNaN(pct) || pct < 0 || pct > 100)) {
      errors.percentage = "Enter a valid percentage between 0 and 100.";
    }
  }

  if (education.highestQualification === "graduation" || education.highestQualification === "post_graduation") {
    if (!education.cgpa?.trim()) errors.cgpa = "CGPA is required.";
    const cgpa = Number(education.cgpa);
    if (education.cgpa && (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10)) {
      errors.cgpa = "Enter a valid CGPA between 0 and 10.";
    }
    if (!education.major?.trim()) errors.major = "Major is required.";
  }

  if (basic.age !== null && (basic.age < 18 || basic.age > 25)) {
    errors.dateOfBirth = "Age must be between 18 and 25 years.";
  }

  if (
    !meetsEducationCriteria(education) &&
    education.highestQualification !== "uneducated"
  ) {
    errors.highestQualification =
      errors.highestQualification ??
      "You may not meet the minimum education criteria for this programme.";
  }

  return errors;
}

function yearOptions(): number[] {
  const current = new Date().getFullYear();
  const years: number[] = [];
  for (let y = current; y >= current - 40; y -= 1) {
    years.push(y);
  }
  return years;
}
