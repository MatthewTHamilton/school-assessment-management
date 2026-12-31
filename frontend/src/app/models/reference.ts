export interface AcademicYear {
  id: number;
  year: number;
  isArchived: boolean;
}

export interface Grade {
  id: number;
  level: number;
  displayName: string;
}

export interface Subject {
  id: number;
  name: string;
  code: string | null;
}

export interface AssessmentType {
  id: number;
  name: string;
}