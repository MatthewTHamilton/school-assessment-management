export type AssignmentStatus = 'Draft' | 'Open' | 'Closed';

export interface StudentAssignmentListItem {
  assignmentId: string;
  assessmentName: string;
  schoolClassName: string;
  status: AssignmentStatus;
  maxMarksSnapshot: number;
  dueDate: string | null;
  canSubmitMarks: boolean;
}