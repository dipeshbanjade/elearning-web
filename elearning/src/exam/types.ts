// Shared types for the whole exam feature (templates, papers, question
// bank). Kept in one file inside src/exam so the feature's frontend
// pieces never need to reach outside this folder for its own shapes.

export type ExamFieldType =
  | "logo"
  | "image"
  | "title"
  | "fm"
  | "pm"
  | "time"
  | "subject"
  | "text";

export interface ExamHeaderField {
  fieldId: string;
  type: ExamFieldType;
  label: string;
  value: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  textAlign: "left" | "center" | "right";
}

export interface ExamSection {
  sectionId: string;
  title: string;
  numQuestions: number;
  marksPerQuestion: number;
}

export interface ExamTemplate {
  id: number;
  name: string;
  fields: ExamHeaderField[];
  sections: ExamSection[];
  createdAt: string;
  updatedAt: string;
}

export interface ExamPaperQuestion {
  questionId: string;
  sourceQuestionId?: number;
  text: string;
  options?: string[];
  answer?: string;
}

export interface ExamPaperSection {
  sectionId: string;
  title: string;
  numQuestions: number;
  marksPerQuestion: number;
  questions: ExamPaperQuestion[];
}

export interface ExamPaper {
  id: number;
  title: string;
  subSubCategoryId: number;
  templateId: number;
  headerFields: ExamHeaderField[];
  sections: ExamPaperSection[];
  status: "draft" | "final";
  createdAt: string;
  updatedAt: string;
}

export interface QuestionBankItem {
  questionId: number;
  chapterId: number;
  chapterTitle: string;
  question: string;
  option: string[];
  answer: string;
}
