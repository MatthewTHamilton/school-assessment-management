import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { MarkApi } from '../../data-access/mark-api';
import { AssessmentAssignmentDetail } from '../../models/assessment';
import { MarkRow } from '../../models/mark';
import { AuthService } from '../../core/auth.service';
import { PageHeader } from '../../shared/page-header';
import { PercentPipe } from '../../shared/percent.pipe';

interface EditableRow extends MarkRow {
  inputValue: string;
}

@Component({
  selector: 'app-mark-sheet',
  imports: [FormsModule, RouterLink, PageHeader, PercentPipe],
  template: `
    @if (header(); as h) {
      <app-page-header
        [title]="'Marks: ' + h.assessmentName"
        [subtitle]="h.schoolClassName + ' · Max ' + h.maxMarksSnapshot"
      />
      <p class="hint">
        @if (auth.role() === 'Student') {
          Enter your mark out of {{ h.maxMarksSnapshot }} and save.
        } @else {
          Leave blank for missing marks. Enter 0 for zero. Tab between fields; press Enter to save row.
        }
      </p>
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
              <tr [class.row-missing]="row.isMissing && row.inputValue === ''">
                <td>{{ row.lastName }}, {{ row.firstName }}</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    [max]="h.maxMarksSnapshot"
                    [attr.aria-label]="'Mark for ' + row.lastName"
                    [(ngModel)]="row.inputValue"
                    (keydown.enter)="saveRow(i); $event.preventDefault()"
                  />
                </td>
                <td>{{ livePercentage(row, h.maxMarksSnapshot) | samsPercent }}</td>
                <td>{{ row.inputValue === '' ? 'Missing' : 'Captured' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <div class="actions">
        <button type="button" class="btn primary" (click)="saveAll()">
          {{ auth.role() === 'Student' ? 'Save my mark' : 'Save all' }}
        </button>
        @if (auth.role() === 'Student') {
          <a routerLink="/my-assignments">Back to assignments</a>
        } @else {
          <a routerLink="/classes">Back to classes</a>
        }
      </div>
    }
  `,
  styles: `
    input[type='number'] {
      width: 5rem;
    }
  `,
})
export class MarkSheet implements OnInit {
  readonly assignmentId = input.required<string>();

  protected readonly auth = inject(AuthService);
  private readonly marksApi = inject(MarkApi);
  private readonly assignmentApi = inject(AssessmentApi);

  readonly header = signal<AssessmentAssignmentDetail | null>(null);
  readonly rows = signal<EditableRow[]>([]);

  ngOnInit(): void {
    void this.reload();
  }

  async reload(): Promise<void> {
    const id = this.assignmentId();
    const [header, sheet] = await Promise.all([
      firstValueFrom(this.assignmentApi.getAssignment(id)),
      firstValueFrom(this.marksApi.getSheet(id)),
    ]);
    this.header.set(header);
    this.rows.set(
      sheet.map((r) => ({
        ...r,
        inputValue: r.score === null || r.score === undefined ? '' : String(r.score),
      })),
    );
  }

  livePercentage(row: EditableRow, max: number): number | null {
    if (row.inputValue.trim() === '') return null;
    const score = Number(row.inputValue);
    if (Number.isNaN(score)) return null;
    return Math.round((score / max) * 1000) / 10;
  }

  async saveRow(index: number): Promise<void> {
    const row = this.rows()[index];
    await this.saveMarks([row]);
  }

  async saveAll(): Promise<void> {
    await this.saveMarks(this.rows());
  }

  private async saveMarks(rows: EditableRow[]): Promise<void> {
    const marks = rows.map((r) => ({
      learnerId: r.learnerId,
      score: r.inputValue.trim() === '' ? null : Number(r.inputValue),
    }));
    await firstValueFrom(this.marksApi.save(this.assignmentId(), marks));
    await this.reload();
  }
}