import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { SubmissionApi } from '../../data-access/submission-api';
import { AssessmentDetail } from '../../models/assessment';
import { QUESTION_ANSWER_TYPE_LABELS, QuestionAnswerType } from '../../models/assessment-structure';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { AssignmentStatus } from '../../models/assessment';
import {
  SaveStudentSubmissionRequest,
  StudentSubmission,
  SubmissionStatus,
} from '../../models/student-submission';
import { assignmentIsClosed, assignmentIsDraft, assignmentIsOpen } from '../../shared/assignment-status';
import { PageHeader } from '../../shared/page-header';

interface AnswerFormState {
  textValue: string;
  /** <input type="number"> may bind a number via ngModel. */
  numericValue: string | number | null;
  booleanValue: boolean | null;
  selectedOptionId: string | null;
}

@Component({
  selector: 'app-assignment-assessment',
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    @if (loading()) {
      <p>Loading…</p>
    } @else if (item(); as a) {
      <app-page-header
        [title]="a.name"
        [subtitle]="pageSubtitle()"
      />
      @if (saveMessage()) {
        <p class="save-msg" role="status">{{ saveMessage() }}</p>
      }
      @if (studentBanner()) {
        <p class="banner banner--notice" role="status">{{ studentBanner() }}</p>
      }
      @if (a.description) {
        <p>{{ a.description }}</p>
      }
      <div class="actions actions--page">
        <a class="btn" [routerLink]="['/assignments', assignmentId(), 'marks']">Assignment</a>
        <a class="btn" routerLink="/my-assignments">My assignments</a>
      </div>

      @if (a.sections.length === 0) {
        <p class="hint">No questions have been published for this assessment yet.</p>
      } @else {
        @if (isStudentQuiz()) {
          @if (!awaitingMarkBeforeReview()) {
          <form (ngSubmit)="$event.preventDefault()">
            @for (section of a.sections; track section.id ?? section.title) {
              <article class="section-preview">
                <h2>{{ section.title }}</h2>
                @if (section.instructions) {
                  <p class="hint">{{ section.instructions }}</p>
                }
                <ol>
                  @for (q of section.questions; track q.id ?? q.prompt) {
                    <li class="question-block">
                      <p class="prompt">
                        {{ q.prompt }}
                        @if (q.isRequired) {
                          <span class="required" aria-hidden="true">*</span>
                        }
                      </p>
                      <p class="meta">
                        {{ answerTypeLabel(q.answerType) }} · {{ q.maxMarks }} marks
                        @if (!q.isRequired) {
                          · Optional
                        }
                      </p>
                      @if (canEditAnswers()) {
                        @if (q.id; as qid) {
                          @switch (q.answerType) {
                            @case (QuestionAnswerType.ShortText) {
                              <input
                                type="text"
                                class="field"
                                [name]="'q-' + qid"
                                [(ngModel)]="answerModels[qid].textValue"
                              />
                            }
                            @case (QuestionAnswerType.LongText) {
                              <textarea
                                class="field field--area"
                                rows="4"
                                [name]="'q-' + qid"
                                [(ngModel)]="answerModels[qid].textValue"
                              ></textarea>
                            }
                            @case (QuestionAnswerType.Numeric) {
                              <input
                                type="number"
                                step="any"
                                class="field field--narrow"
                                [name]="'q-' + qid"
                                [(ngModel)]="answerModels[qid].numericValue"
                              />
                            }
                            @case (QuestionAnswerType.TrueFalse) {
                              <div class="choice-row">
                                <label class="choice">
                                  <input
                                    type="radio"
                                    [name]="'q-' + qid"
                                    [checked]="answerModels[qid].booleanValue === true"
                                    (change)="answerModels[qid].booleanValue = true"
                                  />
                                  True
                                </label>
                                <label class="choice">
                                  <input
                                    type="radio"
                                    [name]="'q-' + qid"
                                    [checked]="answerModels[qid].booleanValue === false"
                                    (change)="answerModels[qid].booleanValue = false"
                                  />
                                  False
                                </label>
                              </div>
                            }
                            @case (QuestionAnswerType.MultipleChoice) {
                              <div class="choice-list" role="radiogroup" [attr.aria-label]="q.prompt">
                                @for (opt of q.options; track opt.id ?? opt.label) {
                                  @if (opt.id; as optId) {
                                    <label class="choice-option">
                                      <input
                                        type="radio"
                                        class="choice-option__control"
                                        [name]="'q-' + qid"
                                        [value]="optId"
                                        [(ngModel)]="answerModels[qid].selectedOptionId"
                                      />
                                      <span class="choice-option__label">{{ opt.label }}</span>
                                    </label>
                                  }
                                }
                              </div>
                            }
                            @case (QuestionAnswerType.FileUpload) {
                              <p class="hint">
                                Type a note about your upload (file upload is not supported yet).
                              </p>
                              <input
                                type="text"
                                class="field"
                                [name]="'q-' + qid"
                                [(ngModel)]="answerModels[qid].textValue"
                              />
                            }
                          }
                        }
                      } @else {
                        <p class="answer-display">{{ displayAnswer(q) }}</p>
                      }
                    </li>
                  }
                </ol>
              </article>
            }
            @if (canEditAnswers()) {
              <div class="actions actions--page">
                <button type="button" class="btn" [disabled]="saving()" (click)="save('Draft')">
                  Save draft
                </button>
                <button type="button" class="btn btn--primary" [disabled]="saving()" (click)="save('Submitted')">
                  Submit answers
                </button>
              </div>
            }
          </form>
          }
        } @else {
          @for (section of a.sections; track section.id ?? section.title) {
            <article class="section-preview">
              <h2>{{ section.title }}</h2>
              @if (section.instructions) {
                <p class="hint">{{ section.instructions }}</p>
              }
              <ol>
                @for (q of section.questions; track q.id ?? q.prompt) {
                  <li>
                    <p>{{ q.prompt }}</p>
                    <p class="meta">
                      {{ answerTypeLabel(q.answerType) }} · {{ q.maxMarks }} marks
                      @if (!q.isRequired) {
                        · Optional
                      }
                    </p>
                    @if (q.options.length > 0) {
                      <ul>
                        @for (opt of q.options; track opt.id ?? opt.label) {
                          <li>
                            {{ opt.label }}
                            @if (opt.isCorrect) {
                              <span class="answer-tag">(correct)</span>
                            }
                          </li>
                        }
                      </ul>
                    }
                    @if (modelAnswerLabel(q)) {
                      <p class="model-answer">
                        <span class="answer-tag">Marking answer:</span> {{ modelAnswerLabel(q) }}
                      </p>
                    }
                  </li>
                }
              </ol>
            </article>
          }
        }
      }
    }
  `,
  styles: `
    .section-preview {
      margin-bottom: 1.5rem;
      padding: 1rem 1.15rem;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--bg-surface);
    }
    .section-preview h2 {
      margin: 0 0 0.5rem;
      font-size: 1.1rem;
    }
    .meta {
      margin: 0.25rem 0 0.5rem;
      font-size: 0.875rem;
      color: var(--text-muted);
    }
    .prompt {
      margin: 0;
      font-weight: 500;
    }
    .required {
      color: var(--danger, #c0392b);
    }
    .section-preview ol {
      margin: 0.5rem 0 0;
      padding-left: 1.35rem;
    }
    .question-block {
      margin-bottom: 1.25rem;
    }
    .question-block:last-child {
      margin-bottom: 0;
    }
    .field {
      width: 100%;
      max-width: 32rem;
      padding: 0.45rem 0.6rem;
      border: 1px solid var(--border);
      border-radius: 8px;
    }
    .field--area {
      max-width: 40rem;
      resize: vertical;
    }
    .field--narrow {
      max-width: 10rem;
    }
    .choice-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 1.25rem;
    }
    .choice {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      cursor: pointer;
    }
    .choice-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 40rem;
      margin-top: 0.35rem;
    }
    .choice-option {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      margin: 0;
      padding: 0.6rem 0.75rem;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg-surface, #fff);
      cursor: pointer;
      line-height: 1.45;
    }
    .choice-option:hover {
      border-color: var(--text-muted);
    }
    .choice-option:has(.choice-option__control:checked) {
      border-color: var(--accent, #2563eb);
      background: color-mix(in srgb, var(--accent, #2563eb) 8%, var(--bg-surface, #fff));
    }
    .choice-option__control {
      flex-shrink: 0;
      width: 1rem;
      height: 1rem;
      margin: 0.2rem 0 0;
    }
    .choice-option__label {
      flex: 1;
      min-width: 0;
    }
    .model-answer {
      margin: 0.5rem 0 0;
      font-size: 0.9rem;
    }
    .answer-tag {
      font-weight: 600;
      color: var(--text-muted);
    }
    .answer-display {
      margin: 0.35rem 0 0;
      padding: 0.5rem 0.65rem;
      background: var(--bg-muted, #f4f4f5);
      border-radius: 8px;
      white-space: pre-wrap;
    }
    .save-msg {
      color: var(--success, #1a7f37);
    }
    .banner {
      margin: 0 0 1.25rem;
      padding: 0.85rem 1rem;
      border-radius: 8px;
      border: 1px solid var(--border-strong);
      background: var(--bg-elevated);
      color: var(--text);
      font-size: 0.95rem;
      line-height: 1.55;
    }
    .banner--notice {
      border-color: color-mix(in srgb, var(--accent) 50%, var(--border-strong));
      background: color-mix(in srgb, var(--accent) 16%, var(--bg-surface));
      font-weight: 500;
    }
  `,
})
export class AssignmentAssessment implements OnInit {
  readonly assignmentId = input.required<string>();
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  private readonly api = inject(AssessmentApi);
  private readonly submissionApi = inject(SubmissionApi);

  protected readonly QuestionAnswerType = QuestionAnswerType;
  protected readonly answerTypeLabel = (t: QuestionAnswerType) => QUESTION_ANSWER_TYPE_LABELS[t];

  readonly item = signal<AssessmentDetail | null>(null);
  readonly submission = signal<StudentSubmission | null>(null);
  readonly assignmentStatus = signal<AssignmentStatus | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly saveMessage = signal<string | null>(null);

  /** Plain object so ngModel two-way binding works reliably. */
  protected answerModels: Record<string, AnswerFormState> = {};

  readonly isStudentQuiz = computed(
    () => this.auth.role() === 'Student' && this.auth.can(Permissions.submissionsEdit),
  );

  readonly canEditAnswers = computed(() => {
    if (!this.isStudentQuiz()) {
      return false;
    }
    if (!assignmentIsOpen(this.assignmentStatus())) {
      return false;
    }
    const sub = this.submission();
    return !sub || sub.status === 'Draft';
  });

  /** Submitted quiz; teacher has not finished marking / published results yet. */
  readonly awaitingMarkBeforeReview = computed(() => {
    if (!this.isStudentQuiz() || this.submission()?.status !== 'Submitted') {
      return false;
    }
    return !assignmentIsClosed(this.assignmentStatus());
  });

  readonly pageSubtitle = computed(() => {
    if (this.auth.can(Permissions.assessmentsView)) {
      return 'Teacher view — marking answers are shown below.';
    }
    if (this.awaitingMarkBeforeReview()) {
      return 'Waiting for your teacher to record your mark.';
    }
    if (this.canEditAnswers()) {
      return 'Answer the questions below. Save a draft anytime, then submit when you are done.';
    }
    if (this.submission()?.status === 'Submitted' && assignmentIsClosed(this.assignmentStatus())) {
      return 'Your submitted answers (read-only).';
    }
    return 'Read your saved answers below.';
  });

  readonly studentBanner = computed(() => {
    if (!this.isStudentQuiz()) {
      return null;
    }
    const status = this.assignmentStatus();
    if (this.awaitingMarkBeforeReview()) {
      return (
        'Your answers have been submitted. You cannot view your answers until your teacher has ' +
        'recorded your mark. After your teacher completes this assessment, you can review your ' +
        'answers here and see your mark on the assignment page.'
      );
    }
    if (assignmentIsDraft(status)) {
      return 'This assessment is not open for answers yet.';
    }
    if (assignmentIsClosed(status) && this.submission()) {
      return 'This assessment is complete. Your submitted answers are shown below.';
    }
    return null;
  });

  ngOnInit(): void {
    void this.load();
  }

  protected modelAnswerLabel(q: AssessmentDetail['sections'][number]['questions'][number]): string | null {
    if (q.answerType === QuestionAnswerType.MultipleChoice) {
      return null;
    }
    const text = q.modelAnswer?.trim();
    return text ? text : null;
  }

  protected displayAnswer(q: AssessmentDetail['sections'][number]['questions'][number]): string {
    const id = q.id;
    if (!id) {
      return '—';
    }
    const state = this.answerModels[id] ?? emptyAnswerForm();
    switch (q.answerType) {
      case QuestionAnswerType.Numeric: {
        const display = formatNumericAnswer(state.numericValue);
        return display ?? '—';
      }
      case QuestionAnswerType.TrueFalse:
        return state.booleanValue === null ? '—' : state.booleanValue ? 'True' : 'False';
      case QuestionAnswerType.MultipleChoice: {
        const opt = q.options.find((o) => o.id === state.selectedOptionId);
        return opt?.label ?? '—';
      }
      default:
        return state.textValue.trim() !== '' ? state.textValue : '—';
    }
  }

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      const assignmentId = this.assignmentId();
      const [assessment, assignment] = await Promise.all([
        firstValueFrom(this.api.getAssignmentAssessment(assignmentId)),
        firstValueFrom(this.api.getAssignment(assignmentId)),
      ]);
      this.item.set(assessment);
      this.assignmentStatus.set(assignment.status);

      if (this.isStudentQuiz()) {
        const sub = await firstValueFrom(this.submissionApi.getMySubmission(assignmentId));
        this.submission.set(sub);
        this.hydrateAnswers(assessment, sub);
      }
    } finally {
      this.loading.set(false);
    }
  }

  async save(status: SubmissionStatus): Promise<void> {
    if (!this.canEditAnswers() || !this.item()) {
      return;
    }
    this.saving.set(true);
    this.saveMessage.set(null);
    try {
      const body = {
        status,
        answers: this.buildSavePayload(this.item()!),
      };
      const saved = await firstValueFrom(
        this.submissionApi.saveMySubmission(this.assignmentId(), body),
      );
      this.submission.set(saved);
      this.saveMessage.set(
        status === 'Submitted'
          ? 'Answers submitted. Your teacher will record your mark when marking is complete.'
          : 'Draft saved.',
      );
    } finally {
      this.saving.set(false);
    }
  }

  private hydrateAnswers(assessment: AssessmentDetail, submission: StudentSubmission | null): void {
    const byQuestion = new Map(submission?.answers.map((a) => [a.questionId, a]) ?? []);
    const map: Record<string, AnswerFormState> = {};
    for (const section of assessment.sections) {
      for (const q of section.questions) {
        if (!q.id) {
          continue;
        }
        const stored = byQuestion.get(q.id);
        map[q.id] = {
          textValue: stored?.textValue ?? '',
          numericValue: stored?.numericValue != null ? String(stored.numericValue) : '',
          booleanValue: stored?.booleanValue ?? null,
          selectedOptionId: stored?.selectedOptionId ?? null,
        };
      }
    }
    this.answerModels = map;
  }

  private buildSavePayload(assessment: AssessmentDetail) {
    const map = this.answerModels;
    const items: SaveStudentSubmissionRequest['answers'] = [];
    for (const section of assessment.sections) {
      for (const q of section.questions) {
        if (!q.id) {
          continue;
        }
        const state = map[q.id] ?? emptyAnswerForm();
        items.push({
          questionId: q.id,
          textValue: state.textValue.trim() || null,
          numericValue: parseNumericAnswer(state.numericValue),
          booleanValue: state.booleanValue,
          selectedOptionId: state.selectedOptionId,
        });
      }
    }
    return items;
  }
}

function emptyAnswerForm(): AnswerFormState {
  return {
    textValue: '',
    numericValue: null,
    booleanValue: null,
    selectedOptionId: null,
  };
}

function parseNumericAnswer(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  const trimmed = value.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumericAnswer(value: string | number | null | undefined): string | null {
  const parsed = parseNumericAnswer(value);
  return parsed === null ? null : String(parsed);
}
