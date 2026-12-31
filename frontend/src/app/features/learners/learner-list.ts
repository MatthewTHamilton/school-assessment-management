import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LearnerApi } from '../../data-access/learner-api';
import { LearnerSummary } from '../../models/learner';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-learner-list',
  imports: [RouterLink, FormsModule, PageHeader],
  template: `
    <app-page-header title="Learners" subtitle="Canonical learner records shared across classes." />
    <div class="toolbar">
      <label>
        Search
        <input [(ngModel)]="search" (ngModelChange)="reload()" placeholder="Name or student number" />
      </label>
      @if (auth.can(Permissions.learnersEdit)) {
        <a class="btn primary" routerLink="/learners/new">New learner</a>
      }
    </div>
    <table>
      <thead>
        <tr>
          <th scope="col">Last name</th>
          <th scope="col">First name</th>
          <th scope="col">Student no.</th>
        </tr>
      </thead>
      <tbody>
        @for (l of learners(); track l.id) {
          <tr>
            <td><a [routerLink]="['/learners', l.id]">{{ l.lastName }}</a></td>
            <td>{{ l.firstName }}</td>
            <td>{{ l.studentNumber ?? '—' }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class LearnerList implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  private readonly api = inject(LearnerApi);
  readonly learners = signal<LearnerSummary[]>([]);
  search = '';

  ngOnInit(): void {
    void this.reload();
  }

  async reload(): Promise<void> {
    const result = await firstValueFrom(this.api.list(this.search || undefined, false, 1, 100));
    this.learners.set(result.items);
  }
}