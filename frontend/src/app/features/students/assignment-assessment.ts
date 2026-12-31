import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { AssessmentDetail } from '../../models/assessment';
import { QUESTION_ANSWER_TYPE_LABELS, QuestionAnswerType } from '../../models/assessment-structure';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-assignment-assessment',
  imports: [RouterLink, PageHeader],
  template: `
    @if (loading()) {
      <p>Loading…</p>
    } @else if (item(); as a) {
      <app-page-header
        [title]="a.name"
        [subtitle]="
          auth.can(Permissions.assessmentsView)
            ? 'Teacher view — marking answers are shown below.'
            : 'Read the questions below. Marking answers are not shown.'
        "
      />
      @if (a.description) {
        <p>{{ a.description }}</p>
      }
      <div class="actions actions--page">
        <a class="btn" [routerLink]="['/assignments', assignmentId(), 'marks']">Back to assignment</a>
        <a class="btn" routerLink="/my-assignments">My assignments</a>
      </div>

      @if (a.sections.length === 0) {
        <p class="hint">No questions have been published for this assessment yet.</p>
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
      margin: 0.25rem 0 0;
      font-size: 0.875rem;
      color: var(--text-muted);
    }
    .model-answer {
      margin: 0.5rem 0 0;
      font-size: 0.9rem;
    }
    .answer-tag {
      font-weight: 600;
      color: var(--text-muted);
    }
  `,
})
export class AssignmentAssessment implements OnInit {
  readonly assignmentId = input.required<string>();
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  private readonly api = inject(AssessmentApi);

  protected readonly QuestionAnswerType = QuestionAnswerType;
  protected readonly answerTypeLabel = (t: QuestionAnswerType) => QUESTION_ANSWER_TYPE_LABELS[t];

  protected modelAnswerLabel(q: AssessmentDetail['sections'][number]['questions'][number]): string | null {
    if (q.answerType === QuestionAnswerType.MultipleChoice) {
      return null;
    }
    const text = q.modelAnswer?.trim();
    return text ? text : null;
  }

  readonly item = signal<AssessmentDetail | null>(null);
  readonly loading = signal(true);

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.item.set(await firstValueFrom(this.api.getAssignmentAssessment(this.assignmentId())));
    } finally {
      this.loading.set(false);
    }
  }
}