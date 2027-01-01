import { AssignmentStatus } from '../models/assessment';

/** API serializes enums as strings; persisted clients may still use numeric values. */
export type AssignmentStatusLike = AssignmentStatus | 'Draft' | 'Open' | 'Closed' | null | undefined;

export function assignmentIsOpen(status: AssignmentStatusLike): boolean {
  return status === AssignmentStatus.Open || status === 'Open';
}

export function assignmentIsDraft(status: AssignmentStatusLike): boolean {
  return status === AssignmentStatus.Draft || status === 'Draft';
}

export function assignmentIsClosed(status: AssignmentStatusLike): boolean {
  return status === AssignmentStatus.Closed || status === 'Closed';
}

export function assignmentStatusLabel(status: AssignmentStatusLike): string {
  if (assignmentIsOpen(status)) {
    return 'Open';
  }
  if (assignmentIsClosed(status)) {
    return 'Closed';
  }
  if (assignmentIsDraft(status)) {
    return 'Draft';
  }
  return 'Unknown';
}