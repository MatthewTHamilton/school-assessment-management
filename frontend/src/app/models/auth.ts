export type UserRole = 'Admin' | 'Teacher' | 'Student';

export const Permissions = {
  classesView: 'classes.view',
  classesEdit: 'classes.edit',
  learnersView: 'learners.view',
  learnersEdit: 'learners.edit',
  assessmentsView: 'assessments.view',
  assessmentsEdit: 'assessments.edit',
  assignmentsView: 'assignments.view',
  assignmentsEdit: 'assignments.edit',
  marksView: 'marks.view',
  marksEdit: 'marks.edit',
  submissionsEdit: 'submissions.edit',
  usersView: 'users.view',
  usersEdit: 'users.edit',
  usersDelete: 'users.delete',
} as const;

export type Permission = (typeof Permissions)[keyof typeof Permissions];

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  permissions: Permission[];
  learnerId: string | null;
}

export interface LoginResponse {
  accessToken: string;
  expiresAtUtc: string;
  profile: UserProfile;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  displayName: string;
  role: UserRole;
  learnerId: string | null;
}

export interface UserSummary {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  learnerId: string | null;
}