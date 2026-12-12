export interface SubjectListItem {
  id: string;
  name: string;
  description?: string;
}

export interface ChapterContentItem {
  id: string;
  title: string;
  content?: string;
}

export interface ChapterVideoItem {
  id: string;
  title?: string;
  videoLinkPublicId?: string;
  videoLinkUrl?: string;
  order?: number;
}

export interface ChapterPdfItem {
  id: string;
  title?: string;
  filePublicId?: string;
  fileUrl?: string;
}

export interface ChapterAssignmentItem {
  id: string;
  title?: string;
  hint?: string;
  deadline?: string;
}

export interface ChapterPracticeItem {
  id: string;
  question: string;
  option: string[];
  answer: string;
}

export interface ChapterImportantQuestionItem {
  id: string;
  question: string;
  answer?: string;
}

// A chapter's assignment, carried alongside the title of the chapter it
// came from — used for the sidebar/right-panel assignment views, which show
// assignments across every chapter in a subject at once.
export interface SidebarAssignment extends ChapterAssignmentItem {
  chapterTitle: string;
}

export interface LiveClassItem {
  id: number;
  title: string;
  teacherName: string;
  subjectName: string;
  startTime: string;
  endTime: string;
  meetLink: string;
  status: "upcoming" | "live" | "ended" | "cancelled";
}

export interface Chapter {
  id: string;
  subSubCategoryId: string;
  chapterTitle: string;
  chapterDesc?: string;
  chapterThumbnail?: string;
  orderColumn?: number;
  chapterContent: ChapterContentItem[];
  chapterVideo: ChapterVideoItem[];
  chapterPdf: ChapterPdfItem[];
  chapterAssignment: ChapterAssignmentItem[];
  chapterPractice: ChapterPracticeItem[];
  chapterImportantQuestion: ChapterImportantQuestionItem[];
}
