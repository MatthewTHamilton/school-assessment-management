import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiErrorService } from '../../core/api-error.service';
import { ReferenceApi } from '../../data-access/reference-api';
import { SchoolClassApi } from '../../data-access/school-class-api';
import { AcademicYear, Grade, Subject } from '../../models/reference';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-class-form',
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <app-page-header [title]="isEdit() ? 'Edit class' : 'New class'" />
    <form class="form" (ngSubmit)="save()">
      <label>
        Class name
        <input name="name" [(ngModel)]="name" required maxlength="256" />
      </label>
      <label>
        Academic year
        <select name="year" [(ngModel)]="academicYearId" required>
          @for (y of years(); track y.id) {
            <option [ngValue]="y.id">{{ y.year }}</option>
          }
        </select>
      </label>
      <label>
        Grade
        <select name="grade" [(ngModel)]="gradeId" required>
          @for (g of grades(); track g.id) {
            <option [ngValue]="g.id">{{ g.displayName }}</option>
          }
        </select>
      </label>
      <label>
        Subject
        <select name="subject" [(ngModel)]="subjectId" required>
          @for (s of subjects(); track s.id) {
            <option [ngValue]="s.id">{{ s.name }}</option>
          }
        </select>
      </label>
      <div class="actions">
        <button class="btn primary" type="submit" [disabled]="saving()">Save</button>
        <a routerLink="/classes">Cancel</a>
      </div>
    </form>
  `,
  styles: `
    .form {
      display: grid;
      gap: 1rem;
      max-width: 28rem;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .actions {
      display: flex;
      gap: 1rem;
      align-items: center;
    }
  `,
})
export class ClassForm implements OnInit {
  readonly id = input<string>();

  private readonly api = inject(SchoolClassApi);
  private readonly reference = inject(ReferenceApi);
  private readonly router = inject(Router);
  private readonly errors = inject(ApiErrorService);

  readonly years = signal<AcademicYear[]>([]);
  readonly grades = signal<Grade[]>([]);
  readonly subjects = signal<Subject[]>([]);
  readonly saving = signal(false);
  readonly isEdit = signal(false);

  name = '';
  academicYearId = 0;
  gradeId = 0;
  subjectId = 0;

  ngOnInit(): void {
    void this.init();
  }

  async init(): Promise<void> {
    const [years, grades, subjects] = await Promise.all([
      firstValueFrom(this.reference.getAcademicYears()),
      firstValueFrom(this.reference.getGrades()),
      firstValueFrom(this.reference.getSubjects()),
    ]);
    this.years.set(years);
    this.grades.set(grades);
    this.subjects.set(subjects);

    const editId = this.id();
    if (editId) {
      this.isEdit.set(true);
      const detail = await firstValueFrom(this.api.get(editId));
      this.name = detail.name;
      this.academicYearId = detail.academicYearId;
      this.gradeId = detail.gradeId;
      this.subjectId = detail.subjectId;
    } else if (years.length > 0) {
      const y2027 = years.find((y) => y.year === 2027) ?? years[0];
      this.academicYearId = y2027.id;
      this.gradeId = grades.find((g) => g.level === 10)?.id ?? grades[0].id;
      this.subjectId = subjects.find((s) => s.name === 'Information Technology')?.id ?? subjects[0].id;
    }
  }

  async save(): Promise<void> {
    this.errors.clear();
    this.saving.set(true);
    const body = {
      name: this.name.trim(),
      academicYearId: this.academicYearId,
      gradeId: this.gradeId,
      subjectId: this.subjectId,
    };
    try {
      const editId = this.id();
      const result = editId
        ? await firstValueFrom(this.api.update(editId, body))
        : await firstValueFrom(this.api.create(body));
      await this.router.navigate(['/classes', result.id]);
    } finally {
      this.saving.set(false);
    }
  }
}