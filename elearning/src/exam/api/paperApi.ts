import axios from "axios";
import { getStoredUser } from "../../helper/helper";
import type { ExamHeaderField, ExamPaperSection } from "../types";

interface CreatePaperPayload {
  title: string;
  subSubCategoryId: string;
  templateId: string;
  headerFields: ExamHeaderField[];
  sections: ExamPaperSection[];
}

interface UpdatePaperPayload {
  title?: string;
  headerFields?: ExamHeaderField[];
  sections?: ExamPaperSection[];
  status?: "draft" | "final";
}

class PaperApi {
  baseUrl: string = import.meta.env.VITE_BASEAPI || "http://localhost:8093/api";

  private authHeaders() {
    const token = getStoredUser()?.token;
    return { Authorization: `Bearer ${token}` };
  }

  async fetchQuestionBank(subSubCategoryId: string) {
    const res = await axios({
      url: `${this.baseUrl}/exam/question-bank/${subSubCategoryId}`,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchPapers(subSubCategoryId?: string) {
    const res = await axios({
      url: `${this.baseUrl}/exam/papers`,
      method: "get",
      params: subSubCategoryId ? { subSubCategoryId } : undefined,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchPaperById(id: string) {
    const res = await axios({
      url: `${this.baseUrl}/exam/papers/${id}`,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async createPaper(data: CreatePaperPayload) {
    const res = await axios({
      url: `${this.baseUrl}/exam/papers`,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updatePaper(id: string, data: UpdatePaperPayload) {
    const res = await axios({
      url: `${this.baseUrl}/exam/papers/${id}`,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deletePaper(id: number) {
    const res = await axios({
      url: `${this.baseUrl}/exam/papers/${id}`,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }
}

export default new PaperApi();
