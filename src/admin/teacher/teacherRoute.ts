import axios from "axios";
import { getStoredUser } from "../../helper/helper";

export interface Chapter {
  id: string;
  subSubCategoryId: string;
  chapterTitle: string;
  chapterDesc?: string;
  chapterThumbnail?: string;
  orderColumn?: number;
}

interface ChapterPayload {
  subSubCategoryId: string;
  chapterTitle: string;
  chapterDesc?: string;
  chapterThumbnail?: string;
  orderColumn?: number;
}

export interface ChapterVideo {
  id: string;
  title?: string;
  videoLinkPublicId?: string;
  videoLinkUrl?: string;
  order?: number;
}

export interface ChapterPdf {
  id: string;
  title?: string;
  filePublicId?: string;
  fileUrl?: string;
}

export interface ChapterAssignment {
  id: string;
  title?: string;
  hint?: string;
  deadline?: string;
}

export interface ChapterPractice {
  id: string;
  question: string;
  option: string[];
  answer: string;
}

export interface ChapterImportantQuestion {
  id: string;
  question: string;
  answer?: string;
}

export interface ChapterContentItem {
  id: string;
  title: string;
  content?: string;
  order?: number;
}

export interface ChapterDetail extends Chapter {
  chapterContent: ChapterContentItem[];
  chapterVideo: ChapterVideo[];
  chapterPdf: ChapterPdf[];
  chapterAssignment: ChapterAssignment[];
  chapterPractice: ChapterPractice[];
  chapterImportantQuestion: ChapterImportantQuestion[];
}

export interface TeacherAssignedSubject {
  subsubCatId: string;
  subsubcatName: string;
  googleMeetEnabled?: boolean;
}

export interface TeacherAssignedGrade {
  subCatId: string;
  subCatName: string;
  subjects: TeacherAssignedSubject[];
}

export interface TeacherAssignedCategory {
  categoryId: string;
  categoryName: string;
  grades: TeacherAssignedGrade[];
}

export interface LiveClass {
  id: number;
  title: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  meetLink: string;
  status: "upcoming" | "live" | "ended" | "cancelled";
  subSubCategory?: { name: string };
}

export interface LiveClassPayload {
  title: string;
  description?: string;
  categoryId: string;
  subCategoryId: string;
  subSubCategoryId: string;
  startTime: string;
  endTime: string;
  timeZone: string;
}

class teacherRoute {
  baseUrl: string = import.meta.env.VITE_BASEAPI || "http://localhost:8093/api";

  private authHeaders() {
    const token = getStoredUser()?.token;
    return { Authorization: `Bearer ${token}` };
  }

  async fetchTeacherMenu() {
    const url = `${this.baseUrl}/teacher/menu-list`;
    const res = await axios({
      url,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data as {
      success: boolean;
      assignMenu: TeacherAssignedCategory[];
    };
  }

  async fetchAssignedLearners(subCatId?: string) {
    const url = `${this.baseUrl}/teacher/learner-list`;
    const res = await axios({
      url,
      method: "get",
      params: { subCatId },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchChapters(subSubCategoryId: string) {
    const url = `${this.baseUrl}/teacher/chapter-list`;
    const res = await axios({
      url,
      method: "post",
      data: { subSubCategoryId },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async createChapter(data: ChapterPayload) {
    const url = `${this.baseUrl}/teacher/create-chapter-name`;
    const res = await axios({
      url,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updateChapter(id: string, data: ChapterPayload) {
    const url = `${this.baseUrl}/teacher/update-chapter/${id}`;
    const res = await axios({
      url,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchChapterById(chapterId: string) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}`;
    const res = await axios({
      url,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async addChapterContent(
    chapterId: string,
    data: { title: string; content: string; order?: number },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/content`;
    const res = await axios({
      url,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteChapterContent(chapterId: string, itemId: string) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/content/${itemId}`;
    const res = await axios({
      url,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async extractText(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    const res = await axios.post(`${this.baseUrl}/teacher/ocr/read`, formData, {
      headers: this.authHeaders(),
    });
    return res.data as {
      success: boolean;
      text: string;
      html: string;
      fileName: string;
    };
  }

  async updateChapterContent(
    chapterId: string,
    itemId: string,
    data: { title: string; content: string; order?: number },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/content/${itemId}`;
    const res = await axios({
      url,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async addChapterVideo(
    chapterId: string,
    data: { title: string; url: string; order?: number },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/video`;
    const res = await axios({
      url,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updateChapterVideo(
    chapterId: string,
    itemId: string,
    data: { title: string; url: string; order?: number },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/video/${itemId}`;
    const res = await axios({
      url,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteChapterVideo(chapterId: string, itemId: string) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/video/${itemId}`;
    const res = await axios({
      url,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async addChapterPdf(chapterId: string, data: { title: string; url: string }) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/pdf`;
    const res = await axios({
      url,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async uploadChapterPdf(chapterId: string, title: string, file: File) {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);
    const res = await axios.post(
      `${this.baseUrl}/teacher/chapter/${chapterId}/pdf/upload`,
      formData,
      { headers: this.authHeaders() },
    );
    return res?.data;
  }

  async fetchLearnerPdf(chapterId: string, itemId: string) {
    const res = await axios.get(
      `${this.baseUrl}/learner/chapter/${chapterId}/pdf/${itemId}/view`,
      { headers: this.authHeaders(), responseType: "blob" },
    );
    return URL.createObjectURL(res.data);
  }

  async updateChapterPdf(
    chapterId: string,
    itemId: string,
    data: { title: string; url: string },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/pdf/${itemId}`;
    const res = await axios({
      url,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteChapterPdf(chapterId: string, itemId: string) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/pdf/${itemId}`;
    const res = await axios({
      url,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async addChapterAssignment(
    chapterId: string,
    data: { title: string; hint?: string; deadline?: string },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/assignment`;
    const res = await axios({
      url,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updateChapterAssignment(
    chapterId: string,
    itemId: string,
    data: { title: string; hint?: string; deadline?: string },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/assignment/${itemId}`;
    const res = await axios({
      url,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteChapterAssignment(chapterId: string, itemId: string) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/assignment/${itemId}`;
    const res = await axios({
      url,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async addChapterPractice(
    chapterId: string,
    data: { question: string; option: string[]; answer: string },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/practice`;
    const res = await axios({
      url,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updateChapterPractice(
    chapterId: string,
    itemId: string,
    data: { question: string; option: string[]; answer: string },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/practice/${itemId}`;
    const res = await axios({
      url,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteChapterPractice(chapterId: string, itemId: string) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/practice/${itemId}`;
    const res = await axios({
      url,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async bulkAddChapterPractice(
    chapterId: string,
    questions: { question: string; option: string[]; answer: string }[],
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/practice/bulk`;
    const res = await axios({
      url,
      method: "post",
      data: { questions },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async addChapterImportantQuestion(
    chapterId: string,
    data: { question: string; answer?: string },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/important-question`;
    const res = await axios({
      url,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updateChapterImportantQuestion(
    chapterId: string,
    itemId: string,
    data: { question: string; answer?: string },
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/important-question/${itemId}`;
    const res = await axios({
      url,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteChapterImportantQuestion(chapterId: string, itemId: string) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/important-question/${itemId}`;
    const res = await axios({
      url,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async bulkAddChapterImportantQuestion(
    chapterId: string,
    questions: { question: string; answer?: string }[],
  ) {
    const url = `${this.baseUrl}/teacher/chapter/${chapterId}/important-question/bulk`;
    const res = await axios({
      url,
      method: "post",
      data: { questions },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async createLiveClass(data: LiveClassPayload) {
    const url = `${this.baseUrl}/teacher/live-classes`;
    const res = await axios({
      url,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async listMyLiveClasses() {
    const url = `${this.baseUrl}/teacher/live-classes`;
    const res = await axios({
      url,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data as { success: boolean; data: LiveClass[] };
  }

  async cancelLiveClass(id: number) {
    const url = `${this.baseUrl}/teacher/live-classes/${id}`;
    const res = await axios({
      url,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }
}

export default new teacherRoute();
