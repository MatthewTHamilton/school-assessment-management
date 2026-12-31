import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { UserApi } from '../../data-access/user-api';
import { LearnerApi } from '../../data-access/learner-api';
import { CreateUserRequest, UserRole, UserSummary } from '../../models/auth';
import { LearnerSummary } from '../../models/learner';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-user-list',
  imports: [FormsModule, PageHeader],
  template: `
    <app-page-header title="Users" subtitle="Create accounts and assign Admin, Teacher, or Student roles." />
  <section class="form" aria-labelledby="create-user-heading">
      <h2 id="create-user-heading">New account</h2>
      <label>
        Email
        <input type="email" [(ngModel)]="email" name="email" required />
      </label>
      <label>
        Display name
        <input [(ngModel)]="displayName" name="displayName" required />
      </label>
      <label>
        Password
        <input type="password" [(ngModel)]="password" name="password" required />
      </label>
      <label>
        Role
        <select [(ngModel)]="role" name="role">
          <option value="Admin">Admin</option>
          <option value="Teacher">Teacher</option>
          <option value="Student">Student</option>
        </select>
      </label>
      @if (role === 'Student') {
        <label>
          Linked learner
          <select [(ngModel)]="learnerId" name="learnerId" required>
            <option [ngValue]="null">Select learner</option>
            @for (l of learners(); track l.id) {
              <option [ngValue]="l.id">{{ l.lastName }}, {{ l.firstName }}</option>
            }
          </select>
        </label>
      }
      <div class="actions">
        <button type="button" class="btn primary" (click)="create()" [disabled]="busy()">Create user</button>
      </div>
      @if (message()) {
        <p class="hint" role="status">{{ message() }}</p>
      }
    </section>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Email</th>
            <th scope="col">Name</th>
            <th scope="col">Role</th>
          </tr>
        </thead>
        <tbody>
          @for (u of users(); track u.id) {
            <tr>
              <td>{{ u.email }}</td>
              <td>{{ u.displayName }}</td>
              <td>{{ u.role }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class UserList implements OnInit {
  private readonly usersApi = inject(UserApi);
  private readonly learnerApi = inject(LearnerApi);

  readonly users = signal<UserSummary[]>([]);
  readonly learners = signal<LearnerSummary[]>([]);
  readonly message = signal('');
  readonly busy = signal(false);

  email = '';
  displayName = '';
  password = '';
  role: UserRole = 'Teacher';
  learnerId: string | null = null;

  async ngOnInit(): Promise<void> {
    await this.reload();
    const learnersPage = await firstValueFrom(this.learnerApi.list(undefined, false, 1, 200));
    this.learners.set(learnersPage.items);
  }

  async create(): Promise<void> {
    this.message.set('');
    this.busy.set(true);
    const body: CreateUserRequest = {
      email: this.email.trim(),
      password: this.password,
      displayName: this.displayName.trim(),
      role: this.role,
      learnerId: this.role === 'Student' ? this.learnerId : null,
    };
    try {
      await firstValueFrom(this.usersApi.create(body));
      this.message.set('User created.');
      this.email = '';
      this.password = '';
      this.displayName = '';
      await this.reload();
    } finally {
      this.busy.set(false);
    }
  }

  private async reload(): Promise<void> {
    this.users.set(await firstValueFrom(this.usersApi.list()));
  }
}