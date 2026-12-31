import { AssessmentSection } from './assessment-structure';

export interface AssessmentSummary {
  id: string;
  name: string;
  subjectName: string;
  gradeDisplayName: string;
  assessmentTypeName: string;
  maxMarks: number;
  isArchived: boolean;
}

export interface AssessmentDetail {
  id: string;
  name: string;
  subjectId: number;
  subjectName: string;
  gradeId: number;
  gradeDisplayName: string;
  assessmentTypeId: number;
  assessmentTypeName: string;
  maxMarks: number;
  description: string | null;
  isArchived: boolean;
  sourceAssessmentId: string | null;
  structureLocked: boolean;
  sections: AssessmentSection[];
}

export enum AssignmentStatus {
  Draft = 0,
  Open = 1,
  Closed = 2,
}

export interface AssessmentAssignmentSummary {
  id: string;
  assessmentId: string;
  assessmentName: string;
  assessmentDate: string;
  dueDate: string | null;
  status: AssignmentStatus;
  maxMarksSnapshot: number;
  marksCapturedCount: number;
  enrolledLearnerCount: number;
}

export interface AssessmentAssignmentDetail {
  id: string;
  assessmentId: string;
  assessmentName: string;
  schoolClassId: string;
  schoolClassName: string;
  assessmentDate: string;
  dueDate: string | null;
  status: AssignmentStatus;
  maxMarksSnapshot: number;
}