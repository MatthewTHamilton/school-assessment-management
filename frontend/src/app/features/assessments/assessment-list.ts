import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { ReferenceApi } from '../../data-access/reference-api';
import { AssessmentSummary } from '../../models/assessment';
import { Grade, Subject } from '../../models/reference';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-assessment-list',
  imports: [RouterLink, FormsModule, PageHeader],
  template: `
    <app-page-header title="Assessments" subtitle="Reusable assessment definitions." />
    <div class="toolbar filters">
      <input [(ngModel)]="search" (ngModelChange)="reload()" placeholder="Search name" />
      <select [(ngModel)]="subjectId" (ngModelChange)="reload()">
        <option [ngValue]="undefined">All subjects</option>
        @for (s of subjects(); track s.id) {
          <option [ngValue]="s.id">{{ s.name }}</option>
        }
      </select>
      <select [(ngModel)]="gradeId" (ngModelChange)="reload()">
        <option [ngValue]="undefined">All grades</option>
        @for (g of grades(); track g.id) {
          <option [ngValue]="g.id">{{ g.displayName }}</option>
        }
      </select>
      @if (auth.can(Permissions.assessmentsEdit)) {
        <a class="btn primary" routerLink="/assessments/new">New assessment</a>
      }
    </div>
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Subject</th>
          <th>Grade</th>
          <th>Type</th>
          <th>Max</th>
        </tr>
      </thead>
      <tbody>
        @for (a of items(); track a.id) {
          <tr>
            <td><a [routerLink]="['/assessments', a.id]">{{ a.name }}</a></td>
            <td>{{ a.subjectName }}</td>
            <td>{{ a.gradeDisplayName }}</td>
            <td>{{ a.assessmentTypeName }}</td>
            <td>{{ a.maxMarks }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class AssessmentList implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  private readonly api = inject(AssessmentApi);
  private readonly reference = inject(ReferenceApi);

  readonly items = signal<AssessmentSummary[]>([]);
  readonly subjects = signal<Subject[]>([]);
  readonly grades = signal<Grade[]>([]);

  search = '';
  subjectId?: number;
  gradeId?: number;

  ngOnInit(): void {
    void this.init();
  }

  async init(): Promise<void> {
    const [subjects, grades] = await Promise.all([
      firstValueFrom(this.reference.getSubjects()),
      firstValueFrom(this.reference.getGrades()),
    ]);
    this.subjects.set(subjects);
    this.grades.set(grades);
    await this.reload();
  }

  async reload(): Promise<void> {
    const result = await firstValueFrom(
      this.api.list({
        q: this.search || undefined,
        subjectId: this.subjectId,
        gradeId: this.gradeId,
        page: 1,
        pageSize: 100,
      }),
    );
    this.items.set(result.items);
  }
}