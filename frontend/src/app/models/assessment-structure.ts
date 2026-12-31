export enum QuestionAnswerType {
  ShortText = 'ShortText',
  LongText = 'LongText',
  Numeric = 'Numeric',
  TrueFalse = 'TrueFalse',
  MultipleChoice = 'MultipleChoice',
  FileUpload = 'FileUpload',
}

export const QUESTION_ANSWER_TYPE_LABELS: Record<QuestionAnswerType, string> = {
  [QuestionAnswerType.ShortText]: 'Short answer',
  [QuestionAnswerType.LongText]: 'Long answer / paragraph',
  [QuestionAnswerType.Numeric]: 'Numeric answer',
  [QuestionAnswerType.TrueFalse]: 'True / false',
  [QuestionAnswerType.MultipleChoice]: 'Multiple choice',
  [QuestionAnswerType.FileUpload]: 'File hand-in',
};

export interface AssessmentQuestionOption {
  id: string | null;
  label: string;
  sortOrder: number;
}

export interface AssessmentQuestion {
  id: string | null;
  prompt: string;
  answerType: QuestionAnswerType;
  maxMarks: number;
  isRequired: boolean;
  sortOrder: number;
  options: AssessmentQuestionOption[];
}

export interface AssessmentSection {
  id: string | null;
  title: string;
  instructions: string | null;
  sortOrder: number;
  questions: AssessmentQuestion[];
}

export function totalMarksFromSections(sections: AssessmentSection[]): number {
  return sections
    .flatMap((s) => s.questions)
    .reduce((sum, q) => sum + (Number.isFinite(q.maxMarks) ? q.maxMarks : 0), 0);
}

export function createEmptyQuestion(): AssessmentQuestion {
  return {
    id: null,
    prompt: '',
    answerType: QuestionAnswerType.ShortText,
    maxMarks: 1,
    isRequired: true,
    sortOrder: 0,
    options: [
      { id: null, label: '', sortOrder: 0 },
      { id: null, label: '', sortOrder: 1 },
    ],
  };
}

export function createEmptySection(): AssessmentSection {
  return {
    id: null,
    title: '',
    instructions: null,
    sortOrder: 0,
    questions: [],
  };
}

export function serializeSectionsForApi(sections: AssessmentSection[]) {
  return sections.map((section, si) => ({
    id: section.id,
    title: section.title,
    instructions: section.instructions,
    sortOrder: si,
    questions: section.questions.map((question, qi) => ({
      id: question.id,
      prompt: question.prompt,
      answerType: question.answerType,
      maxMarks: question.maxMarks,
      isRequired: question.isRequired,
      sortOrder: qi,
      options:
        question.answerType === QuestionAnswerType.MultipleChoice
          ? question.options.map((option, oi) => ({
              id: option.id,
              label: option.label,
              sortOrder: oi,
            }))
          : [],
    })),
  }));
}