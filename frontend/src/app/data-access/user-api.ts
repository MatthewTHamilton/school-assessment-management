import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { CreateUserRequest, UserSummary } from '../models/auth';

@Injectable({ providedIn: 'root' })
export class UserApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/users`;

  list() {
    return this.http.get<UserSummary[]>(this.base);
  }

  create(body: CreateUserRequest) {
    return this.http.post<UserSummary>(this.base, body);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}