import { Component, input, model } from '@angular/core';
import { ControlContainer, FormsModule, NgForm } from '@angular/forms';
import {
  AssessmentSection,
  createEmptyQuestion,
  createEmptySection,
  QUESTION_ANSWER_TYPE_LABELS,
  QuestionAnswerType,
  totalMarksFromSections,
} from '../../models/assessment-structure';

@Component({
  selector: 'app-assessment-structure-editor',
  imports: [FormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: NgForm }],
  template: `
    <div class="structure">
      <div class="structure-header">
        <h2>Sections &amp; questions</h2>
        <p class="hint">
          Build the assessment in sections. Choose an answer type per question; total marks:
          <strong>{{ totalMarks() }}</strong>
        </p>
      </div>

      @for (section of sections(); track $index; let si = $index) {
        <article class="section-card">
          <div class="section-header">
            <label>
              Section title
              <input
                [(ngModel)]="section.title"
                [name]="'section-title-' + si"
                [disabled]="disabled()"
                required
              />
            </label>
            <button
              type="button"
              class="btn danger"
              [disabled]="disabled()"
              (click)="removeSection(si)"
            >
              Remove section
            </button>
          </div>
          <label>
            Instructions <span class="optional">(optional)</span>
            <textarea
              [(ngModel)]="section.instructions"
              [name]="'section-instructions-' + si"
              [disabled]="disabled()"
              rows="2"
            ></textarea>
          </label>

          @for (question of section.questions; track $index; let qi = $index) {
            <div class="question-card">
              <label>
                Question
                <textarea
                  [(ngModel)]="question.prompt"
                  [name]="'q-prompt-' + si + '-' + qi"
                  [disabled]="disabled()"
                  rows="2"
                  required
                ></textarea>
              </label>
              <div class="question-row">
                <label>
                  Answer type
                  <select
                    [(ngModel)]="question.answerType"
                    [name]="'q-type-' + si + '-' + qi"
                    [disabled]="disabled()"
                    (ngModelChange)="onAnswerTypeChange(question)"
                  >
                    @for (t of answerTypes; track t) {
                      <option [ngValue]="t">{{ answerTypeLabel(t) }}</option>
                    }
                  </select>
                </label>
                <label>
                  Max marks
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    [(ngModel)]="question.maxMarks"
                    [name]="'q-marks-' + si + '-' + qi"
                    [disabled]="disabled()"
                  />
                </label>
                <label class="checkbox">
                  <input
                    type="checkbox"
                    [(ngModel)]="question.isRequired"
                    [name]="'q-req-' + si + '-' + qi"
                    [disabled]="disabled()"
                  />
                  Required
                </label>
              </div>

              @if (question.answerType === QuestionAnswerType.MultipleChoice) {
                <fieldset class="options">
                  <legend>Options</legend>
                  @for (option of question.options; track $index; let oi = $index) {
                    <div class="option-row">
                      <input
                        [(ngModel)]="option.label"
                        [name]="'q-opt-' + si + '-' + qi + '-' + oi"
                        [disabled]="disabled()"
                        placeholder="Option label"
                      />
                      <label class="checkbox correct-flag">
                        <input
                          type="checkbox"
                          [(ngModel)]="option.isCorrect"
                          [name]="'q-opt-correct-' + si + '-' + qi + '-' + oi"
                          [disabled]="disabled()"
                        />
                        Correct
                      </label>
                      <button
                        type="button"
                        class="link"
                        [disabled]="disabled() || question.options.length <= 2"
                        (click)="removeOption(question, oi)"
                      >
                        Remove
                      </button>
                    </div>
                  }
                  <button type="button" class="btn" [disabled]="disabled()" (click)="addOption(question)">
                    Add option
                  </button>
                </fieldset>
              }

              <fieldset class="marking-answer">
                <legend>Marking answer <span class="optional">(teachers only)</span></legend>
                @switch (question.answerType) {
                  @case (QuestionAnswerType.TrueFalse) {
                    <label>
                      Correct answer
                      <select
                        [(ngModel)]="question.modelAnswer"
                        [name]="'q-model-tf-' + si + '-' + qi"
                        [disabled]="disabled()"
                      >
                        <option [ngValue]="null">Not set</option>
                        <option ngValue="True">True</option>
                        <option ngValue="False">False</option>
                      </select>
                    </label>
                  }
                  @case (QuestionAnswerType.Numeric) {
                    <label>
                      Expected value
                      <input
                        [(ngModel)]="question.modelAnswer"
                        [name]="'q-model-num-' + si + '-' + qi"
                        [disabled]="disabled()"
                        placeholder="e.g. 42 or 3.14"
                      />
                    </label>
                  }
                  @case (QuestionAnswerType.ShortText) {
                    <label>
                      Model answer
                      <input
                        [(ngModel)]="question.modelAnswer"
                        [name]="'q-model-short-' + si + '-' + qi"
                        [disabled]="disabled()"
                      />
                    </label>
                  }
                  @case (QuestionAnswerType.LongText) {
                    <label>
                      Marking guidance
                      <textarea
                        [(ngModel)]="question.modelAnswer"
                        [name]="'q-model-long-' + si + '-' + qi"
                        [disabled]="disabled()"
                        rows="2"
                      ></textarea>
                    </label>
                  }
                  @case (QuestionAnswerType.FileUpload) {
                    <label>
                      Marking rubric <span class="optional">(optional)</span>
                      <textarea
                        [(ngModel)]="question.modelAnswer"
                        [name]="'q-model-file-' + si + '-' + qi"
                        [disabled]="disabled()"
                        rows="2"
                      ></textarea>
                    </label>
                  }
                  @case (QuestionAnswerType.MultipleChoice) {
                    <p class="hint">Mark one or more options as <strong>Correct</strong> above.</p>
                  }
                }
              </fieldset>

              <button
                type="button"
                class="link remove-q"
                [disabled]="disabled()"
                (click)="removeQuestion(section, qi)"
              >
                Remove question
              </button>
            </div>
          }

          <button type="button" class="btn" [disabled]="disabled()" (click)="addQuestion(section)">
            Add question
          </button>
        </article>
      }

      <button type="button" class="btn primary" [disabled]="disabled()" (click)="addSection()">
        Add section
      </button>
    </div>
  `,
  styles: `
    .structure-header h2 {
      margin: 0 0 0.35rem;
      font-size: 1.2rem;
    }
    .section-card {
      margin-bottom: 1.5rem;
      padding: 1.15rem 1.25rem;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--bg-surface);
    }
    .section-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .section-header label {
      flex: 1;
      min-width: 14rem;
    }
    .optional {
      font-weight: 400;
      color: var(--text-muted);
    }
    .question-card {
      margin: 1.25rem 0;
      padding: 1rem;
      border-radius: 10px;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
    }
    .question-row {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem 1.25rem;
      align-items: flex-end;
      margin-top: 0.75rem;
    }
    .options {
      margin-top: 1rem;
      border: none;
      padding: 0;
    }
    .options legend {
      font-size: 0.875rem;
      font-weight: 500;
      margin-bottom: 0.5rem;
    }
    .option-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
    }
    .option-row input {
      flex: 1;
    }
    .link {
      border: none;
      background: none;
      color: var(--link);
      cursor: pointer;
      text-decoration: underline;
      font: inherit;
    }
    .remove-q {
      margin-top: 0.75rem;
    }
    .marking-answer {
      margin-top: 1rem;
      border: 1px dashed var(--border);
      border-radius: 8px;
      padding: 0.75rem 1rem;
    }
    .marking-answer legend {
      font-size: 0.875rem;
      font-weight: 500;
    }
    .correct-flag {
      white-space: nowrap;
      font-size: 0.875rem;
    }
  `,
})
export class AssessmentStructureEditor {
  readonly sections = model.required<AssessmentSection[]>();
  readonly disabled = input(false);

  protected readonly QuestionAnswerType = QuestionAnswerType;
  protected readonly answerTypes = Object.values(QuestionAnswerType);
  protected readonly answerTypeLabel = (t: QuestionAnswerType) => QUESTION_ANSWER_TYPE_LABELS[t];

  totalMarks(): number {
    return totalMarksFromSections(this.sections());
  }

  addSection(): void {
    this.sections.update((list) => [...list, createEmptySection()]);
  }

  removeSection(index: number): void {
    this.sections.update((list) => list.filter((_, i) => i !== index));
  }

  addQuestion(section: AssessmentSection): void {
    section.questions.push(createEmptyQuestion());
    this.sections.update((list) => [...list]);
  }

  removeQuestion(section: AssessmentSection, index: number): void {
    section.questions.splice(index, 1);
    this.sections.update((list) => [...list]);
  }

  onAnswerTypeChange(question: AssessmentSection['questions'][number]): void {
    if (
      question.answerType === QuestionAnswerType.MultipleChoice &&
      question.options.length < 2
    ) {
      question.options = [
        { id: null, label: '', sortOrder: 0, isCorrect: false },
        { id: null, label: '', sortOrder: 1, isCorrect: false },
      ];
    }
    if (question.answerType !== QuestionAnswerType.MultipleChoice) {
      question.modelAnswer = null;
    }
    this.sections.update((list) => [...list]);
  }

  addOption(question: AssessmentSection['questions'][number]): void {
    question.options.push({
      id: null,
      label: '',
      sortOrder: question.options.length,
      isCorrect: false,
    });
    this.sections.update((list) => [...list]);
  }

  removeOption(question: AssessmentSection['questions'][number], index: number): void {
    question.options.splice(index, 1);
    this.sections.update((list) => [...list]);
  }
}