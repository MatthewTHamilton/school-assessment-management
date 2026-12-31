import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AssessmentApi } from '../../data-access/assessment-api';
import { AssessmentDetail as AssessmentDetailModel } from '../../models/assessment';
import { QUESTION_ANSWER_TYPE_LABELS, QuestionAnswerType } from '../../models/assessment-structure';
import { AuthService } from '../../core/auth.service';
import { Permissions } from '../../models/auth';
import { ConfirmDialogService } from '../../core/confirm-dialog.service';
import { PageHeader } from '../../shared/page-header';

@Component({
  selector: 'app-assessment-detail',
  imports: [RouterLink, PageHeader],
  template: `
    @if (item(); as a) {
      <app-page-header [title]="a.name" />
      <p>{{ a.gradeDisplayName }} · {{ a.subjectName }} · {{ a.assessmentTypeName }} · Max {{ a.maxMarks }}</p>
      @if (a.description) {
        <p>{{ a.description }}</p>
      }
      <div class="actions actions--page">
        @if (auth.can(Permissions.assessmentsEdit)) {
          <a class="btn" [routerLink]="['/assessments', a.id, 'edit']">Edit</a>
          <button type="button" class="btn" (click)="duplicate()">Duplicate</button>
          @if (!a.isArchived) {
            <button type="button" class="btn danger" (click)="archive()">Archive</button>
          }
        }
        <a class="btn" routerLink="/assessments">Back to list</a>
      </div>

      <section aria-labelledby="structure-heading">
        <h2 id="structure-heading">Structure</h2>
        @if (a.sections.length === 0) {
          <p class="hint">No sections defined yet.</p>
        } @else {
          @for (section of a.sections; track section.id ?? section.title) {
            <article class="section-preview">
              <h3>{{ section.title }}</h3>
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
      </section>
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
    .section-preview h3 {
      margin: 0 0 0.5rem;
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
export class AssessmentDetail implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly Permissions = Permissions;
  readonly id = input.required<string>();
  private readonly api = inject(AssessmentApi);
  private readonly confirmDialog = inject(ConfirmDialogService);
  readonly item = signal<AssessmentDetailModel | null>(null);

  protected readonly answerTypeLabel = (t: QuestionAnswerType) => QUESTION_ANSWER_TYPE_LABELS[t];

  protected modelAnswerLabel(q: AssessmentDetailModel['sections'][number]['questions'][number]): string | null {
    if (q.answerType === QuestionAnswerType.MultipleChoice) {
      return null;
    }
    const text = q.modelAnswer?.trim();
    return text ? text : null;
  }

  ngOnInit(): void {
    void this.reload();
  }

  async reload(): Promise<void> {
    this.item.set(await firstValueFrom(this.api.get(this.id())));
  }

  async duplicate(): Promise<void> {
    const copy = await firstValueFrom(this.api.duplicate(this.id()));
    this.item.set(copy);
  }

  async archive(): Promise<void> {
    const a = this.item();
    if (!a) {
      return;
    }
    const ok = await this.confirmDialog.confirm({
      title: 'Archive assessment',
      message: `Archive ${a.name}? It will be hidden from normal lists and this cannot be undone.`,
      confirmLabel: 'Archive',
      danger: true,
    });
    if (!ok) {
      return;
    }
    await firstValueFrom(this.api.archive(this.id()));
    await this.reload();
  }
}