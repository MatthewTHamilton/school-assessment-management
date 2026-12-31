export interface SchoolClassSummary {
  id: string;
  name: string;
  academicYear: number;
  gradeDisplayName: string;
  subjectName: string;
  teacherId: string | null;
  teacherName: string | null;
  isArchived: boolean;
}

export interface SchoolClassDetail {
  id: string;
  name: string;
  academicYearId: number;
  academicYear: number;
  gradeId: number;
  gradeDisplayName: string;
  subjectId: number;
  subjectName: string;
  teacherId: string | null;
  teacherName: string | null;
  isArchived: boolean;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export interface CreateSchoolClassRequest {
  name: string;
  academicYearId: number;
  gradeId: number;
  subjectId: number;
  teacherId: string | null;
}