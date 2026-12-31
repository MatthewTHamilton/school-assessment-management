import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import {
  AssessmentAssignmentDetail,
  AssessmentDetail,
  AssessmentSummary,
  AssignmentStatus,
} from '../models/assessment';
import { QuestionAnswerType } from '../models/assessment-structure';
import { PagedResult } from '../models/school-class';

export type AssessmentWriteBody = {
  name: string;
  subjectId: number;
  gradeId: number;
  assessmentTypeId: number;
  maxMarks?: number | null;
  description?: string | null;
  sections?: {
    id: string | null;
    title: string;
    instructions: string | null;
    sortOrder: number;
    questions: {
      id: string | null;
      prompt: string;
      answerType: QuestionAnswerType;
      maxMarks: number;
      isRequired: boolean;
      sortOrder: number;
      modelAnswer: string | null;
      options: { id: string | null; label: string; sortOrder: number; isCorrect?: boolean }[];
    }[];
  }[];
};

@Injectable({ providedIn: 'root' })
export class AssessmentApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  list(filters: {
    subjectId?: number;
    gradeId?: number;
    assessmentTypeId?: number;
    q?: string;
    includeArchived?: boolean;
    page?: number;
    pageSize?: number;
  }) {
    let params = new HttpParams()
      .set('includeArchived', filters.includeArchived ?? false)
      .set('page', filters.page ?? 1)
      .set('pageSize', filters.pageSize ?? 25);
    if (filters.subjectId !== undefined) params = params.set('subjectId', filters.subjectId);
    if (filters.gradeId !== undefined) params = params.set('gradeId', filters.gradeId);
    if (filters.assessmentTypeId !== undefined) {
      params = params.set('assessmentTypeId', filters.assessmentTypeId);
    }
    if (filters.q) params = params.set('q', filters.q);
    return this.http.get<PagedResult<AssessmentSummary>>(`${this.base}/assessments`, { params });
  }

  get(id: string) {
    return this.http.get<AssessmentDetail>(`${this.base}/assessments/${id}`);
  }

  create(body: AssessmentWriteBody) {
    return this.http.post<AssessmentDetail>(`${this.base}/assessments`, body);
  }

  update(id: string, body: AssessmentWriteBody) {
    return this.http.put<AssessmentDetail>(`${this.base}/assessments/${id}`, body);
  }

  duplicate(id: string) {
    return this.http.post<AssessmentDetail>(`${this.base}/assessments/${id}/duplicate`, null);
  }

  archive(id: string) {
    return this.http.post(`${this.base}/assessments/${id}/archive`, null);
  }

  assign(body: {
    assessmentId: string;
    schoolClassIds: string[];
    assessmentDate: string;
    dueDate?: string | null;
    status: AssignmentStatus;
  }) {
    return this.http.post<AssessmentAssignmentDetail[]>(`${this.base}/assessment-assignments`, body);
  }

  getAssignment(id: string) {
    return this.http.get<AssessmentAssignmentDetail>(`${this.base}/assessment-assignments/${id}`);
  }

  /** Questions and options only — model answers stripped for students. */
  getAssignmentAssessment(assignmentId: string) {
    return this.http.get<AssessmentDetail>(
      `${this.base}/assessment-assignments/${assignmentId}/assessment`,
    );
  }
}