import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { UserApi } from '../../data-access/user-api';
import { LearnerApi } from '../../data-access/learner-api';
import { CreateUserRequest, Permissions, UserRole, UserSummary } from '../../models/auth';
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
    <section aria-labelledby="accounts-heading">
      <h2 id="accounts-heading">Accounts</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Email</th>
              <th scope="col">Name</th>
              <th scope="col">Role</th>
              @if (canDeleteUsers()) {
                <th scope="col">Actions</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (u of users(); track u.id) {
              <tr>
                <td>{{ u.email }}</td>
                <td>{{ u.displayName }}</td>
                <td>{{ u.role }}</td>
                @if (canDeleteUsers()) {
                  <td>
                    @if (!isCurrentUser(u)) {
                      <button
                        type="button"
                        class="btn danger"
                        [attr.aria-label]="'Delete account ' + u.email"
                        (click)="remove(u)"
                      >
                        Delete
                      </button>
                    } @else {
                      <span class="hint">Current session</span>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: `
    section h2 {
      margin: 0 0 1rem;
      font-size: 1.2rem;
    }
    td .btn.danger {
      min-width: 5.5rem;
    }
  `,
})
export class UserList implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  private readonly usersApi = inject(UserApi);
  private readonly learnerApi = inject(LearnerApi);

  readonly canDeleteUsers = computed(
    () => this.auth.role() === 'Admin' || this.auth.can(Permissions.usersDelete),
  );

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
    await this.auth.refreshProfile();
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

  isCurrentUser(user: UserSummary): boolean {
    const me = this.auth.profile()?.id;
    return !!me && me.toLowerCase() === user.id.toLowerCase();
  }

  async remove(user: UserSummary): Promise<void> {
    const ok = confirm(`Delete account ${user.email}? This cannot be undone.`);
    if (!ok) {
      return;
    }
    this.message.set('');
    this.busy.set(true);
    try {
      await firstValueFrom(this.usersApi.delete(user.id));
      this.message.set('User deleted.');
      await this.reload();
    } finally {
      this.busy.set(false);
    }
  }

  private async reload(): Promise<void> {
    this.users.set(await firstValueFrom(this.usersApi.list()));
  }
}