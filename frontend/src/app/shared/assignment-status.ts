import { AssignmentStatus } from '../models/assessment';

export function assignmentStatusLabel(status: AssignmentStatus): string {
  switch (status) {
    case AssignmentStatus.Open:
      return 'Open';
    case AssignmentStatus.Closed:
      return 'Closed';
    case AssignmentStatus.Draft:
      return 'Draft';
    default:
      return 'Unknown';
  }
}