import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { ReferenceApi } from '../../data-access/reference-api';
import { AssessmentType, Grade, Subject } from '../../models/reference';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-assessment-form',
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <app-page-header [title]="id() ? 'Edit assessment' : 'New assessment'" />
    <form class="form" (ngSubmit)="save()">
      <label>Name <input [(ngModel)]="name" name="name" required /></label>
      <label>
        Subject
        <select [(ngModel)]="subjectId" name="subjectId" required>
          @for (s of subjects(); track s.id) {
            <option [ngValue]="s.id">{{ s.name }}</option>
          }
        </select>
      </label>
      <label>
        Grade
        <select [(ngModel)]="gradeId" name="gradeId" required>
          @for (g of grades(); track g.id) {
            <option [ngValue]="g.id">{{ g.displayName }}</option>
          }
        </select>
      </label>
      <label>
        Type
        <select [(ngModel)]="typeId" name="typeId" required>
          @for (t of types(); track t.id) {
            <option [ngValue]="t.id">{{ t.name }}</option>
          }
        </select>
      </label>
      <label>Max marks <input type="number" min="1" step="0.5" [(ngModel)]="maxMarks" name="maxMarks" required /></label>
      <label>Description <textarea [(ngModel)]="description" name="description" rows="3"></textarea></label>
      <div class="actions">
        <button class="btn primary" type="submit">Save</button>
        <a class="btn" routerLink="/assessments">Cancel</a>
      </div>
    </form>
  `,
})
export class AssessmentForm implements OnInit {
  readonly id = input<string>();
  private readonly api = inject(AssessmentApi);
  private readonly reference = inject(ReferenceApi);
  private readonly router = inject(Router);

  readonly subjects = signal<Subject[]>([]);
  readonly grades = signal<Grade[]>([]);
  readonly types = signal<AssessmentType[]>([]);

  name = '';
  subjectId = 0;
  gradeId = 0;
  typeId = 0;
  maxMarks = 100;
  description = '';

  ngOnInit(): void {
    void this.init();
  }

  async init(): Promise<void> {
    const [subjects, grades, types] = await Promise.all([
      firstValueFrom(this.reference.getSubjects()),
      firstValueFrom(this.reference.getGrades()),
      firstValueFrom(this.reference.getAssessmentTypes()),
    ]);
    this.subjects.set(subjects);
    this.grades.set(grades);
    this.types.set(types);

    const editId = this.id();
    if (editId) {
      const a = await firstValueFrom(this.api.get(editId));
      this.name = a.name;
      this.subjectId = a.subjectId;
      this.gradeId = a.gradeId;
      this.typeId = a.assessmentTypeId;
      this.maxMarks = a.maxMarks;
      this.description = a.description ?? '';
    } else {
      this.subjectId = subjects[0]?.id ?? 0;
      this.gradeId = grades.find((g) => g.level === 10)?.id ?? grades[0]?.id ?? 0;
      this.typeId = types[0]?.id ?? 0;
    }
  }

  async save(): Promise<void> {
    const body = {
      name: this.name.trim(),
      subjectId: this.subjectId,
      gradeId: this.gradeId,
      assessmentTypeId: this.typeId,
      maxMarks: this.maxMarks,
      description: this.description.trim() || null,
    };
    const editId = this.id();
    const result = editId
      ? await firstValueFrom(this.api.update(editId, body))
      : await firstValueFrom(this.api.create(body));
    await this.router.navigate(['/assessments', result.id]);
  }
}