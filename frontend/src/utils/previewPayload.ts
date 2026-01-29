import type {
  DocumentType,
  EducationDetails,
  ExtractedMarks,
  MockedSubject,
  UploadedDocument
} from "../types";

/** Mocked subjects for 10th / 12th (education section and document extraction). */
export function getMockedSubjectsForQualification(
  q: "tenth" | "twelfth"
): MockedSubject[] {
  if (q === "tenth") {
    return [
      { name: "Maths", score: "78/100" },
      { name: "Science", score: "74/100" },
      { name: "English", score: "81/100" }
    ];
  }
  return [
    { name: "Physics", score: "72/100" },
    { name: "Chemistry", score: "75/100" },
    { name: "Maths", score: "79/100" }
  ];
}

const MARKSHEET_TYPES: DocumentType[] = [
  "tenth_marksheet",
  "twelfth_marksheet",
  "graduation_marksheet",
  "post_graduation_marksheet"
];

/** Mocked extracted details per document type (aligned with upload-document logic). */
export function getMockedExtractionForDocument(
  doc: UploadedDocument,
  education: EducationDetails
): ExtractedMarks | undefined {
  if (!MARKSHEET_TYPES.includes(doc.type)) {
    return undefined;
  }
  const pct = education.percentage ?? "75";
  const cgpa = education.cgpa ?? "7.5";
  const major = education.major ?? "—";

  switch (doc.type) {
    case "tenth_marksheet": {
      const subjects = getMockedSubjectsForQualification("tenth");
      return {
        subjects: subjects.map((s) => s.name),
        subjectScores: subjects,
        percentage: Number(pct) || 75,
        finalGrade: gradeFromPercentage(Number(pct) || 75)
      };
    }
    case "twelfth_marksheet": {
      const subjects = getMockedSubjectsForQualification("twelfth");
      return {
        subjects: subjects.map((s) => s.name),
        subjectScores: subjects,
        percentage: Number(pct) || 75,
        finalGrade: gradeFromPercentage(Number(pct) || 75)
      };
    }
    case "graduation_marksheet":
    case "post_graduation_marksheet":
      return {
        subjects: [major],
        percentage: undefined,
        finalGrade: undefined,
        cgpa,
        major
      };
    default:
      return undefined;
  }
}

function gradeFromPercentage(percentage: number): string {
  if (percentage >= 85) return "A+";
  if (percentage >= 70) return "A";
  if (percentage >= 60) return "B+";
  if (percentage >= 50) return "B";
  return "C";
}
