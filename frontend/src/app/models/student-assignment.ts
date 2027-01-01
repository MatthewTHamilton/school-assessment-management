import type { SubmissionStatus } from './student-submission';

export type AssignmentStatus = 'Draft' | 'Open' | 'Closed';

export interface StudentAssignmentListItem {
  assignmentId: string;
  assessmentName: string;
  schoolClassName: string;
  status: AssignmentStatus;
  maxMarksSnapshot: number;
  dueDate: string | null;
  canViewMarks: boolean;
  canAnswer: boolean;
  submissionStatus: SubmissionStatus | null;
}