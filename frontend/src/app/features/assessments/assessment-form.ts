import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { ReferenceApi } from '../../data-access/reference-api';
import { AssessmentType, Grade, Subject } from '../../models/reference';
import {
  AssessmentSection,
  createEmptySection,
  serializeSectionsForApi,
  totalMarksFromSections,
} from '../../models/assessment-structure';
import { PageHeader } from '../../shared/page-header';
import { AssessmentStructureEditor } from './assessment-structure-editor';

@Component({
  selector: 'app-assessment-form',
  imports: [FormsModule, RouterLink, PageHeader, AssessmentStructureEditor],
  template: `
    <app-page-header
      [title]="id() ? 'Edit assessment' : 'New assessment'"
      subtitle="Set metadata and build sections with custom questions and answer types."
    />
    <form class="form form--wide" (ngSubmit)="save()">
      <fieldset class="meta" [disabled]="loading()">
        <legend>Details</legend>
        <label>Name <input [(ngModel)]="name" name="name" required /></label>
        <label>
          Subject
          <select [(ngModel)]="subjectId" name="subjectId" required [disabled]="structureLocked()">
            @for (s of subjects(); track s.id) {
              <option [ngValue]="s.id">{{ s.name }}</option>
            }
          </select>
        </label>
        <label>
          Grade
          <select [(ngModel)]="gradeId" name="gradeId" required [disabled]="structureLocked()">
            @for (g of grades(); track g.id) {
              <option [ngValue]="g.id">{{ g.displayName }}</option>
            }
          </select>
        </label>
        <label>
          Type
          <select [(ngModel)]="typeId" name="typeId" required [disabled]="structureLocked()">
            @for (t of types(); track t.id) {
              <option [ngValue]="t.id">{{ t.name }}</option>
            }
          </select>
        </label>
        <p class="hint">
          Total marks:
          <strong>{{ computedMaxMarks() }}</strong>
          @if (sections().length > 0) {
            (from questions)
          } @else {
            (add sections or default to 100 until structure is defined)
          }
        </p>
        <label>Description <textarea [(ngModel)]="description" name="description" rows="3"></textarea></label>
      </fieldset>

      @if (structureLocked()) {
        <p class="banner banner--notice">
          Marks were recorded or students have <strong>submitted</strong> answers for this assessment. You can change the
          name and description only. To change questions, duplicate this assessment from its detail page and edit the copy.
        </p>
      }

      <app-assessment-structure-editor [(sections)]="sections" [disabled]="structureLocked()" />

      <div class="actions">
        <button class="btn primary" type="submit" [disabled]="loading()">Save assessment</button>
        <a class="btn" routerLink="/assessments">Cancel</a>
      </div>
    </form>
  `,
  styles: `
    .form--wide {
      max-width: 52rem;
    }
    fieldset.meta {
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.15rem 1.25rem;
      margin: 0 0 1.5rem;
    }
    fieldset.meta legend {
      font-weight: 600;
      padding: 0 0.35rem;
    }
    .banner {
      padding: 0.75rem 1rem;
      border-radius: 8px;
      border: 1px solid var(--border-strong);
      background: var(--bg-elevated);
      margin-bottom: 1rem;
      color: var(--text);
      font-size: 0.95rem;
      line-height: 1.5;
    }
    .banner--notice {
      border-color: color-mix(in srgb, var(--accent) 50%, var(--border-strong));
      background: color-mix(in srgb, var(--accent) 14%, var(--bg-surface));
    }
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
  readonly sections = signal<AssessmentSection[]>([]);
  readonly structureLocked = signal(false);
  readonly loading = signal(false);

  readonly computedMaxMarks = computed(() => {
    const fromStructure = totalMarksFromSections(this.sections());
    return fromStructure > 0 ? fromStructure : 100;
  });

  name = '';
  subjectId = 0;
  gradeId = 0;
  typeId = 0;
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
      this.description = a.description ?? '';
      this.structureLocked.set(a.structureLocked);
      this.sections.set(structuredClone(a.sections));
    } else {
      this.subjectId = subjects[0]?.id ?? 0;
      this.gradeId = grades.find((g) => g.level === 10)?.id ?? grades[0]?.id ?? 0;
      this.typeId = types[0]?.id ?? 0;
      this.sections.set([createEmptySection()]);
    }
  }

  async save(): Promise<void> {
    const fromStructure = totalMarksFromSections(this.sections());
    const hasStructure = this.sections().some((s) => s.questions.length > 0);

    const body = {
      name: this.name.trim(),
      subjectId: this.subjectId,
      gradeId: this.gradeId,
      assessmentTypeId: this.typeId,
      maxMarks: hasStructure ? (fromStructure > 0 ? fromStructure : null) : 100,
      description: this.description.trim() || null,
      sections: this.structureLocked()
        ? undefined
        : serializeSectionsForApi(
            this.sections().filter(
              (s) => s.title.trim() || s.questions.some((q) => q.prompt.trim()),
            ),
          ),
    };

    this.loading.set(true);
    try {
      const editId = this.id();
      const result = editId
        ? await firstValueFrom(this.api.update(editId, body))
        : await firstValueFrom(this.api.create(body));
      await this.router.navigate(['/assessments', result.id]);
    } finally {
      this.loading.set(false);
    }
  }
}