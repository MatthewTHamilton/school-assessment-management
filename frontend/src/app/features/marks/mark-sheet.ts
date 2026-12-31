import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { MarkApi } from '../../data-access/mark-api';
import { AssessmentAssignmentDetail, AssignmentStatus } from '../../models/assessment';
import { MarkRow } from '../../models/mark';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { assignmentStatusLabel } from '../../shared/assignment-status';
import { PageHeader } from '../../shared/page-header';
import { PercentPipe } from '../../shared/percent.pipe';

interface EditableRow extends MarkRow {
  /** Bound to <input type="number">; Angular may coerce this to a number. */
  inputValue: string | number | null;
}

@Component({
  selector: 'app-mark-sheet',
  imports: [FormsModule, RouterLink, PageHeader, PercentPipe],
  template: `
    @if (loading()) {
      <p>Loading mark sheet…</p>
    } @else if (header(); as h) {
      <app-page-header
        [title]="'Marks: ' + h.assessmentName"
        [subtitle]="
          h.schoolClassName +
          ' · ' +
          assignmentStatusLabel(h.status) +
          ' · Max ' +
          h.maxMarksSnapshot
        "
      />
      @if (saveMessage()) {
        <p class="save-msg" role="status">{{ saveMessage() }}</p>
      }
      @if (studentMarksPending()) {
        <p class="hint banner">
          Marks are not published yet. You can view your mark after your teacher completes this assessment.
        </p>
      } @else if (!canEdit()) {
        <p class="hint banner">
          @if (auth.role() === 'Student') {
            Your published mark (read-only).
          } @else if (h.status === AssignmentStatus.Closed) {
            This assignment is closed. Marks are read-only.
          } @else {
            You do not have permission to edit marks.
          }
        </p>
      } @else {
        <p class="hint">
          Capture marks for each enrolled learner. Leave blank for missing; enter 0 for zero. Press Enter in a
          row to save that row only, or use Save all.
        </p>
      }
      @if (!studentMarksPending()) {
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Learner</th>
              <th scope="col">Mark</th>
              <th scope="col">%</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track row.learnerId; let i = $index) {
              <tr [class.row-missing]="row.isMissing && isMarkEmpty(row.inputValue)">
                <td>{{ row.lastName }}, {{ row.firstName }}</td>
                <td>
                  @if (canEdit()) {
                    <input
                      type="number"
                      min="0"
                      [max]="h.maxMarksSnapshot"
                      step="0.5"
                      [attr.aria-label]="'Mark for ' + row.lastName"
                      [(ngModel)]="row.inputValue"
                      (keydown.enter)="saveRow(i); $event.preventDefault()"
                    />
                  } @else {
                    {{ markDisplay(row.inputValue) }}
                  }
                </td>
                <td>{{ livePercentage(row, h.maxMarksSnapshot) | samsPercent }}</td>
                <td>{{ isMarkEmpty(row.inputValue) ? 'Missing' : 'Captured' }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="4">No learners enrolled in this class.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      }
      <div class="actions">
        <a class="btn" [routerLink]="['/assignments', assignmentId(), 'assessment']">View questions</a>
        @if (canEdit()) {
          <button type="button" class="btn primary" (click)="saveAll()" [disabled]="saving()">
            {{ auth.role() === 'Student' ? 'Save my mark' : 'Save all' }}
          </button>
        }
        @if (auth.role() === 'Student') {
          <a routerLink="/my-assignments">Back to assignments</a>
        } @else if (h.schoolClassId) {
          <a class="btn" [routerLink]="['/classes', h.schoolClassId]">Back to class</a>
        } @else {
          <a class="btn" routerLink="/classes">Back to classes</a>
        }
      </div>
    }
  `,
  styles: `
    input[type='number'] {
      width: 5.5rem;
    }
    .banner {
      padding: 0.75rem 1rem;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg-elevated);
    }
    .save-msg {
      margin: 0 0 1rem;
      color: var(--accent-strong);
      font-weight: 500;
    }
  `,
})
export class MarkSheet implements OnInit {
  readonly assignmentId = input.required<string>();

  protected readonly auth = inject(AuthService);
  protected readonly AssignmentStatus = AssignmentStatus;
  protected readonly assignmentStatusLabel = assignmentStatusLabel;
  private readonly marksApi = inject(MarkApi);
  private readonly assignmentApi = inject(AssessmentApi);

  readonly header = signal<AssessmentAssignmentDetail | null>(null);
  readonly rows = signal<EditableRow[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly saveMessage = signal<string | null>(null);

  readonly studentMarksPending = signal(false);

  readonly canEdit = computed(() => {
    const h = this.header();
    if (!h || this.auth.role() === 'Student') {
      return false;
    }
    return this.auth.can(Permissions.marksEdit) && h.status !== AssignmentStatus.Closed;
  });

  ngOnInit(): void {
    void this.reload();
  }

  async reload(): Promise<void> {
    this.loading.set(true);
    this.saveMessage.set(null);
    this.studentMarksPending.set(false);
    try {
      const id = this.assignmentId();
      const header = await firstValueFrom(this.assignmentApi.getAssignment(id));
      this.header.set(header);

      const studentWaiting =
        this.auth.role() === 'Student' && header.status !== AssignmentStatus.Closed;
      if (studentWaiting) {
        this.studentMarksPending.set(true);
        this.rows.set([]);
        return;
      }

      const sheet = await firstValueFrom(this.marksApi.getSheet(id));
      this.rows.set(
        sheet.map((r) => ({
          ...r,
          inputValue: r.score === null || r.score === undefined ? '' : String(r.score),
        })),
      );
    } finally {
      this.loading.set(false);
    }
  }

  isMarkEmpty(value: string | number | null | undefined): boolean {
    return this.markInputText(value) === '';
  }

  markDisplay(value: string | number | null | undefined): string {
    const text = this.markInputText(value);
    return text === '' ? '—' : text;
  }

  livePercentage(row: EditableRow, max: number): number | null {
    const score = this.parseMarkScore(row.inputValue);
    if (score === null) return null;
    return Math.round((score / max) * 1000) / 10;
  }

  private markInputText(value: string | number | null | undefined): string {
    if (value === null || value === undefined) {
      return '';
    }
    if (typeof value === 'string') {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
    return '';
  }

  private parseMarkScore(value: string | number | null | undefined): number | null {
    const text = this.markInputText(value);
    if (text === '') {
      return null;
    }
    const score = Number(text);
    return Number.isNaN(score) ? null : score;
  }

  async saveRow(index: number): Promise<void> {
    const row = this.rows()[index];
    if (!row || !this.canEdit()) {
      return;
    }
    await this.saveMarks([row]);
  }

  async saveAll(): Promise<void> {
    if (!this.canEdit()) {
      return;
    }
    await this.saveMarks(this.rows());
  }

  private async saveMarks(rows: EditableRow[]): Promise<void> {
    const h = this.header();
    if (!h) {
      return;
    }

    for (const r of rows) {
      const score = this.parseMarkScore(r.inputValue);
      if (score === null) {
        continue;
      }
      if (score < 0 || score > h.maxMarksSnapshot) {
        this.saveMessage.set(`Invalid mark for ${r.lastName}. Use 0–${h.maxMarksSnapshot}.`);
        return;
      }
    }

    const marks = rows.map((r) => ({
      learnerId: r.learnerId,
      score: this.parseMarkScore(r.inputValue),
    }));

    this.saving.set(true);
    this.saveMessage.set(null);
    try {
      await firstValueFrom(this.marksApi.save(this.assignmentId(), marks));
      await this.reload();
      this.saveMessage.set(rows.length === 1 ? 'Mark saved.' : 'Marks saved.');
    } finally {
      this.saving.set(false);
    }
  }
}