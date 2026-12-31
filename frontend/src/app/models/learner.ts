export interface LearnerSummary {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string | null;
  isArchived: boolean;
}

export interface LearnerDetail {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string | null;
  isArchived: boolean;
  createdAtUtc: string;
}