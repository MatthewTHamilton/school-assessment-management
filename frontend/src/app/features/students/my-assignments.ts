import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { StudentAssignmentApi } from '../../data-access/student-assignment-api';
import { StudentAssignmentListItem } from '../../models/student-assignment';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-my-assignments',
  imports: [RouterLink, PageHeader],
  template: `
    <app-page-header
      title="My assignments"
      subtitle="Open an assignment to answer questions, save a draft, or submit when ready."
    />
    @if (loading()) {
      <p>Loading…</p>
    } @else if (items().length === 0) {
      <p>No assignments yet. When your teacher publishes work, it will appear here.</p>
    } @else {
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Assessment</th>
              <th scope="col">Class</th>
              <th scope="col">Status</th>
              <th scope="col">Due</th>
              <th scope="col">Max marks</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (a of items(); track a.assignmentId) {
              <tr>
                <td>{{ a.assessmentName }}</td>
                <td>{{ a.schoolClassName }}</td>
                <td>{{ a.status }}</td>
                <td>{{ a.dueDate ?? '—' }}</td>
                <td>{{ a.maxMarksSnapshot }}</td>
                <td class="actions-cell">
                  <a class="btn" [routerLink]="['/assignments', a.assignmentId, 'assessment']">
                    @if (a.canAnswer) {
                      @if (a.submissionStatus === 'Submitted') {
                        Submitted
                      } @else {
                        Answer
                      }
                    } @else if (a.submissionStatus === 'Submitted') {
                      Review answers
                    } @else {
                      Questions
                    }
                  </a>
                  @if (a.canViewMarks) {
                    <a class="btn" [routerLink]="['/assignments', a.assignmentId, 'marks']">View marks</a>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: `
    .actions-cell {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
  `,
})
export class MyAssignments implements OnInit {
  private readonly api = inject(StudentAssignmentApi);

  readonly items = signal<StudentAssignmentListItem[]>([]);
  readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    this.loading.set(true);
    try {
      this.items.set(await firstValueFrom(this.api.list()));
    } finally {
      this.loading.set(false);
    }
  }
}