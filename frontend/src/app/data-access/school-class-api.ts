import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { AssessmentAssignmentSummary } from '../models/assessment';
import { ClassLearner } from '../models/enrolment';
import {
  CreateSchoolClassRequest,
  PagedResult,
  SchoolClassDetail,
  SchoolClassSummary,
} from '../models/school-class';

@Injectable({ providedIn: 'root' })
export class SchoolClassApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  list(academicYearId?: number, includeArchived = false, page = 1, pageSize = 25) {
    let params = new HttpParams()
      .set('includeArchived', includeArchived)
      .set('page', page)
      .set('pageSize', pageSize);
    if (academicYearId !== undefined) {
      params = params.set('academicYearId', academicYearId);
    }
    return this.http.get<PagedResult<SchoolClassSummary>>(`${this.base}/school-classes`, { params });
  }

  get(id: string) {
    return this.http.get<SchoolClassDetail>(`${this.base}/school-classes/${id}`);
  }

  create(body: CreateSchoolClassRequest) {
    return this.http.post<SchoolClassDetail>(`${this.base}/school-classes`, body);
  }

  update(id: string, body: CreateSchoolClassRequest) {
    return this.http.put<SchoolClassDetail>(`${this.base}/school-classes/${id}`, body);
  }

  archive(id: string) {
    return this.http.post(`${this.base}/school-classes/${id}/archive`, null);
  }

  listLearners(classId: string) {
    return this.http.get<ClassLearner[]>(`${this.base}/school-classes/${classId}/learners`);
  }

  enrol(classId: string, learnerId: string) {
    return this.http.post(`${this.base}/school-classes/${classId}/enrolments`, { learnerId });
  }

  removeEnrolment(classId: string, learnerId: string) {
    return this.http.delete(`${this.base}/school-classes/${classId}/enrolments/${learnerId}`);
  }

  listAssignments(classId: string) {
    return this.http.get<AssessmentAssignmentSummary[]>(
      `${this.base}/school-classes/${classId}/assessment-assignments`,
    );
  }
}