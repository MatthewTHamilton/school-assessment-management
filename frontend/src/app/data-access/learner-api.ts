import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { LearnerDetail, LearnerSummary } from '../models/learner';
import { PagedResult } from '../models/school-class';

@Injectable({ providedIn: 'root' })
export class LearnerApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  list(q?: string, includeArchived = false, page = 1, pageSize = 25) {
    let params = new HttpParams()
      .set('includeArchived', includeArchived)
      .set('page', page)
      .set('pageSize', pageSize);
    if (q) {
      params = params.set('q', q);
    }
    return this.http.get<PagedResult<LearnerSummary>>(`${this.base}/learners`, { params });
  }

  get(id: string) {
    return this.http.get<LearnerDetail>(`${this.base}/learners/${id}`);
  }

  create(body: { firstName: string; lastName: string; studentNumber?: string | null }) {
    return this.http.post<LearnerDetail>(`${this.base}/learners`, body);
  }

  update(id: string, body: { firstName: string; lastName: string; studentNumber?: string | null }) {
    return this.http.put<LearnerDetail>(`${this.base}/learners/${id}`, body);
  }

  archive(id: string) {
    return this.http.post(`${this.base}/learners/${id}/archive`, null);
  }
}