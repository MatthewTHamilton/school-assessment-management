import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ApiErrorService } from '../../core/api-error.service';
import { ReferenceApi } from '../../data-access/reference-api';
import { SchoolClassApi } from '../../data-access/school-class-api';
import { UserApi } from '../../data-access/user-api';
import { UserSummary } from '../../models/auth';
import { AcademicYear, Grade, Subject } from '../../models/reference';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-class-form',
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <app-page-header [title]="isEdit() ? 'Edit class' : 'New class'" />
    @if (loading()) {
      <p>Loading…</p>
    } @else {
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
      @if (isAdmin()) {
        <label>
          Teacher
          <select name="teacher" [(ngModel)]="teacherId" required>
            <option [ngValue]="null">Select teacher…</option>
            @for (t of teachers(); track t.id) {
              <option [ngValue]="t.id">{{ t.displayName }} ({{ t.email }})</option>
            }
          </select>
        </label>
      }
      <div class="actions">
        <button class="btn primary" type="submit" [disabled]="saving()">Save</button>
        <a routerLink="/classes">Cancel</a>
      </div>
    </form>
    }
  `,
})
export class ClassForm implements OnInit {
  private readonly api = inject(SchoolClassApi);
  private readonly usersApi = inject(UserApi);
  private readonly auth = inject(AuthService);
  private readonly reference = inject(ReferenceApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly errors = inject(ApiErrorService);

  readonly years = signal<AcademicYear[]>([]);
  readonly grades = signal<Grade[]>([]);
  readonly subjects = signal<Subject[]>([]);
  readonly teachers = signal<UserSummary[]>([]);
  readonly saving = signal(false);
  readonly loading = signal(true);
  readonly isEdit = signal(false);

  name = '';
  academicYearId = 0;
  gradeId = 0;
  subjectId = 0;
  teacherId: string | null = null;

  isAdmin(): boolean {
    return this.auth.role() === 'Admin';
  }

  ngOnInit(): void {
    void this.init();
  }

  private async init(): Promise<void> {
    this.loading.set(true);
    const [years, grades, subjects] = await Promise.all([
      firstValueFrom(this.reference.getAcademicYears()),
      firstValueFrom(this.reference.getGrades()),
      firstValueFrom(this.reference.getSubjects()),
    ]);
    this.years.set(years);
    this.grades.set(grades);
    this.subjects.set(subjects);

    if (this.isAdmin()) {
      const users = await firstValueFrom(this.usersApi.list());
      this.teachers.set(users.filter((u) => u.role === 'Teacher'));
    }

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const editId = params.get('id');
      if (editId) {
        this.isEdit.set(true);
        void this.loadClass(editId);
      } else {
        this.isEdit.set(false);
        this.applyNewDefaults();
        this.loading.set(false);
      }
    });
  }

  private applyNewDefaults(): void {
    const years = this.years();
    const grades = this.grades();
    const subjects = this.subjects();
    if (years.length === 0) {
      return;
    }
    const y2027 = years.find((y) => y.year === 2027) ?? years[0];
    this.academicYearId = y2027.id;
    this.gradeId = grades.find((g) => g.level === 10)?.id ?? grades[0].id;
    this.subjectId = subjects.find((s) => s.name === 'Information Technology')?.id ?? subjects[0].id;
    this.name = '';
    this.teacherId = null;
  }

  private async loadClass(editId: string): Promise<void> {
    this.loading.set(true);
    try {
      const detail = await firstValueFrom(this.api.get(editId));
      this.name = detail.name;
      this.academicYearId = detail.academicYearId;
      this.gradeId = detail.gradeId;
      this.subjectId = detail.subjectId;
      this.teacherId = detail.teacherId;
    } finally {
      this.loading.set(false);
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
      teacherId: this.isAdmin() ? this.teacherId : null,
    };
    try {
      const editId = this.route.snapshot.paramMap.get('id');
      const result = editId
        ? await firstValueFrom(this.api.update(editId, body))
        : await firstValueFrom(this.api.create(body));
      await this.router.navigate(['/classes', result.id]);
    } finally {
      this.saving.set(false);
    }
  }
}