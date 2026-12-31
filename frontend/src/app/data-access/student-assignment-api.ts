import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { StudentAssignmentListItem } from '../models/student-assignment';

@Injectable({ providedIn: 'root' })
export class StudentAssignmentApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/me/assignments`;

  list() {
    return this.http.get<StudentAssignmentListItem[]>(this.base);
  }
}