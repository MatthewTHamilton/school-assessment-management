import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { LearnerApi } from '../../data-access/learner-api';
import { SchoolClassApi } from '../../data-access/school-class-api';
import { AssessmentAssignmentSummary, AssessmentSummary, AssignmentStatus } from '../../models/assessment';
import { ClassLearner } from '../../models/enrolment';
import { SchoolClassDetail } from '../../models/school-class';
import { LearnerSummary } from '../../models/learner';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { assignmentStatusLabel } from '../../shared/assignment-status';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-class-detail',
  imports: [RouterLink, FormsModule, PageHeader],
  template: `
    @if (detail(); as c) {
      <app-page-header
        [title]="c.name"
        [subtitle]="classSubtitle(c)"
      />
      <div class="actions actions--page">
        @if (!c.isArchived && auth.can(Permissions.classesEdit)) {
          <a class="btn" [routerLink]="['/classes', c.id, 'edit']">Edit</a>
          <button type="button" class="btn danger" (click)="archive()">Archive</button>
        }
        <a routerLink="/classes">Back to list</a>
      </div>

      <section aria-labelledby="learners-heading">
        <h2 id="learners-heading">Learners</h2>
        @if (!c.isArchived && auth.can(Permissions.classesEdit)) {
          <div class="row">
            <label>
              Enrol learner
              <select [(ngModel)]="selectedLearnerId">
                <option value="">Select…</option>
                @for (l of availableLearners(); track l.id) {
                  <option [value]="l.id">{{ l.lastName }}, {{ l.firstName }}</option>
                }
              </select>
            </label>
            <button type="button" class="btn primary" (click)="enrol()" [disabled]="!selectedLearnerId">Add</button>
          </div>
        }
        <ul class="learner-list">
          @for (l of learners(); track l.learnerId) {
            <li>
              {{ l.lastName }}, {{ l.firstName }}
              @if (!c.isArchived && auth.can(Permissions.classesEdit)) {
                <button type="button" class="link" (click)="remove(l.learnerId)">Remove</button>
              }
            </li>
          } @empty {
            <li>No learners enrolled.</li>
          }
        </ul>
      </section>

      <section aria-labelledby="assignments-heading">
        <h2 id="assignments-heading">Marks by assessment</h2>
        <p class="hint">
          Open an assignment to view or capture marks for learners in this class.
        </p>
        @if (!c.isArchived && auth.can(Permissions.assignmentsEdit)) {
          <div class="row">
            <label>
              Assessment
              <select [(ngModel)]="assignAssessmentId">
                <option value="">Select…</option>
                @for (a of compatibleAssessments(); track a.id) {
                  <option [value]="a.id">{{ a.name }} (max {{ a.maxMarks }})</option>
                }
              </select>
            </label>
            <label>
              Date
              <input type="date" [(ngModel)]="assignDate" />
            </label>
            <button type="button" class="btn primary" (click)="assign()">Assign</button>
          </div>
        }
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Assessment</th>
                <th scope="col">Date</th>
                <th scope="col">Max</th>
                <th scope="col">Status</th>
                <th scope="col">Captured</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (a of assignments(); track a.id) {
                <tr>
                  <td>{{ a.assessmentName }}</td>
                  <td>{{ a.assessmentDate }}</td>
                  <td>{{ a.maxMarksSnapshot }}</td>
                  <td>{{ assignmentStatusLabel(a.status) }}</td>
                  <td>
                    @if (a.enrolledLearnerCount === 0) {
                      —
                    } @else {
                      {{ a.marksCapturedCount }} / {{ a.enrolledLearnerCount }}
                    }
                  </td>
                  <td>
                    @if (auth.can(Permissions.marksView)) {
                      <a class="btn" [routerLink]="['/assignments', a.id, 'marks']">
                        @if (auth.can(Permissions.marksEdit) && a.status !== AssignmentStatus.Closed) {
                          Capture marks
                        } @else {
                          View marks
                        }
                      </a>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6">No assignments yet. Assign an assessment record to start capturing marks.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    } @else {
      <p>Loading…</p>
    }
  `,
  styles: `
    .link {
      margin-left: 0.75rem;
      background: none;
      border: none;
      color: var(--link);
      cursor: pointer;
      text-decoration: underline;
    }
  `,
})
export class ClassDetail implements OnInit {
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  protected readonly AssignmentStatus = AssignmentStatus;
  protected readonly assignmentStatusLabel = assignmentStatusLabel;
  private readonly classesApi = inject(SchoolClassApi);
  private readonly learnerApi = inject(LearnerApi);
  private readonly assessmentApi = inject(AssessmentApi);
  private readonly confirmDialog = inject(ConfirmDialogService);

  readonly detail = signal<SchoolClassDetail | null>(null);
  readonly learners = signal<ClassLearner[]>([]);
  readonly assignments = signal<AssessmentAssignmentSummary[]>([]);
  readonly availableLearners = signal<LearnerSummary[]>([]);
  readonly compatibleAssessments = signal<AssessmentSummary[]>([]);

  selectedLearnerId = '';
  assignAssessmentId = '';
  assignDate = new Date().toISOString().slice(0, 10);

  ngOnInit(): void {
    void this.reload();
  }

  classSubtitle(c: SchoolClassDetail): string {
    const parts = [c.gradeDisplayName, c.subjectName, String(c.academicYear)];
    if (this.auth.role() === 'Admin' && c.teacherName) {
      parts.push(c.teacherName);
    }
    return parts.join(' · ');
  }

  async reload(): Promise<void> {
    const classId = this.id();
    const [detail, learners, assignments, allLearners] = await Promise.all([
      firstValueFrom(this.classesApi.get(classId)),
      firstValueFrom(this.classesApi.listLearners(classId)),
      firstValueFrom(this.classesApi.listAssignments(classId)),
      firstValueFrom(this.learnerApi.list(undefined, false, 1, 100)),
    ]);
    this.detail.set(detail);
    const assessments = await firstValueFrom(
      this.assessmentApi.list({
        subjectId: detail.subjectId,
        gradeId: detail.gradeId,
        page: 1,
        pageSize: 100,
      }),
    );
    this.compatibleAssessments.set(assessments.items.filter((a) => !a.isArchived));
    this.learners.set(learners);
    this.assignments.set(assignments);
    const enrolled = new Set(learners.map((l) => l.learnerId));
    this.availableLearners.set(allLearners.items.filter((l) => !enrolled.has(l.id)));
  }

  async archive(): Promise<void> {
    const c = this.detail();
    if (!c) {
      return;
    }
    const ok = await this.confirmDialog.confirm({
      title: 'Archive class',
      message: `Archive ${c.name}? It will be hidden from normal lists and this cannot be undone.`,
      confirmLabel: 'Archive',
      danger: true,
    });
    if (!ok) {
      return;
    }
    await firstValueFrom(this.classesApi.archive(this.id()));
    await this.reload();
  }

  async enrol(): Promise<void> {
    if (!this.selectedLearnerId) return;
    await firstValueFrom(this.classesApi.enrol(this.id(), this.selectedLearnerId));
    this.selectedLearnerId = '';
    await this.reload();
  }

  async remove(learnerId: string): Promise<void> {
    await firstValueFrom(this.classesApi.removeEnrolment(this.id(), learnerId));
    await this.reload();
  }

  async assign(): Promise<void> {
    if (!this.assignAssessmentId.trim()) return;
    await firstValueFrom(
      this.assessmentApi.assign({
        assessmentId: this.assignAssessmentId.trim(),
        schoolClassIds: [this.id()],
        assessmentDate: this.assignDate,
        status: AssignmentStatus.Open,
      }),
    );
    this.assignAssessmentId = '';
    await this.reload();
  }
}