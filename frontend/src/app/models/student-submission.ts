export type SubmissionStatus = 'Draft' | 'Submitted';

export interface SubmissionAnswer {
  questionId: string;
  textValue: string | null;
  numericValue: number | null;
  booleanValue: boolean | null;
  selectedOptionId: string | null;
}

export interface StudentSubmission {
  id: string;
  status: SubmissionStatus;
  updatedAtUtc: string;
  submittedAtUtc: string | null;
  answers: SubmissionAnswer[];
}

export interface SaveStudentSubmissionRequest {
  status: SubmissionStatus;
  answers: {
    questionId: string;
    textValue?: string | null;
    numericValue?: number | null;
    booleanValue?: boolean | null;
    selectedOptionId?: string | null;
  }[];
}