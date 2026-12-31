import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { MarkRow } from '../models/mark';

@Injectable({ providedIn: 'root' })
export class MarkApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  getSheet(assignmentId: string) {
    return this.http.get<MarkRow[]>(`${this.base}/assessment-assignments/${assignmentId}/marks`);
  }

  save(assignmentId: string, marks: { learnerId: string; score: number | null }[]) {
    return this.http.put(`${this.base}/assessment-assignments/${assignmentId}/marks`, { marks });
  }
}