import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { SaveStudentSubmissionRequest, StudentSubmission } from '../models/student-submission';

@Injectable({ providedIn: 'root' })
export class SubmissionApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  getMySubmission(assignmentId: string): Observable<StudentSubmission | null> {
    return this.http
      .get<StudentSubmission>(`${this.base}/assessment-assignments/${assignmentId}/my-submission`, {
        observe: 'response',
      })
      .pipe(map((res: HttpResponse<StudentSubmission>) => (res.status === 204 ? null : res.body ?? null)));
  }

  saveMySubmission(assignmentId: string, body: SaveStudentSubmissionRequest) {
    return this.http.put<StudentSubmission>(
      `${this.base}/assessment-assignments/${assignmentId}/my-submission`,
      body,
    );
  }
}