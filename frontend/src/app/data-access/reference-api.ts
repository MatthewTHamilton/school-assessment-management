import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { AcademicYear, AssessmentType, Grade, Subject } from '../models/reference';

@Injectable({ providedIn: 'root' })
export class ReferenceApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  getAcademicYears() {
    return this.http.get<AcademicYear[]>(`${this.base}/academic-years`);
  }

  getGrades() {
    return this.http.get<Grade[]>(`${this.base}/grades`);
  }

  getSubjects() {
    return this.http.get<Subject[]>(`${this.base}/subjects`);
  }

  getAssessmentTypes() {
    return this.http.get<AssessmentType[]>(`${this.base}/assessment-types`);
  }
}