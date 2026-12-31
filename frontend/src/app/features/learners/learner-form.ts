import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LearnerApi } from '../../data-access/learner-api';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-learner-form',
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <app-page-header [title]="id() ? 'Edit learner' : 'New learner'" />
    <form class="form" (ngSubmit)="save()">
      <label>
        First name
        <input [(ngModel)]="firstName" name="firstName" required />
      </label>
      <label>
        Last name
        <input [(ngModel)]="lastName" name="lastName" required />
      </label>
      <label>
        Student number (optional)
        <input [(ngModel)]="studentNumber" name="studentNumber" />
      </label>
      <div class="actions">
        <button class="btn primary" type="submit">Save</button>
        <a routerLink="/learners">Cancel</a>
      </div>
    </form>
  `,
})
export class LearnerForm implements OnInit {
  readonly id = input<string>();
  private readonly api = inject(LearnerApi);
  private readonly router = inject(Router);

  firstName = '';
  lastName = '';
  studentNumber = '';

  ngOnInit(): void {
    const editId = this.id();
    if (editId) {
      void firstValueFrom(this.api.get(editId)).then((l) => {
        this.firstName = l.firstName;
        this.lastName = l.lastName;
        this.studentNumber = l.studentNumber ?? '';
      });
    }
  }

  async save(): Promise<void> {
    const body = {
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      studentNumber: this.studentNumber.trim() || null,
    };
    const editId = this.id();
    const result = editId
      ? await firstValueFrom(this.api.update(editId, body))
      : await firstValueFrom(this.api.create(body));
    await this.router.navigate(['/learners', result.id]);
  }
}