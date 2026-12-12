import axios from "axios";
import { getStoredUser } from "../helper/helper";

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

export interface ExamHeaderTemplate {
  _id: string;
  name: string;
  fields: ExamHeaderField[];
  createdAt: string;
  updatedAt: string;
}

interface TemplatePayload {
  name: string;
  fields: ExamHeaderField[];
}

class ExamTemplateApi {
  baseUrl: string = import.meta.env.VITE_BASEAPI || "http://localhost:8093/api";

  private authHeaders() {
    const token = getStoredUser()?.token;
    return { Authorization: `Bearer ${token}` };
  }

  async fetchTemplates() {
    const res = await axios({
      url: `${this.baseUrl}/superadmin/exam-header-templates`,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchTemplateById(id: string) {
    const res = await axios({
      url: `${this.baseUrl}/superadmin/exam-header-templates/${id}`,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async createTemplate(data: TemplatePayload) {
    const res = await axios({
      url: `${this.baseUrl}/superadmin/exam-header-templates`,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updateTemplate(id: string, data: TemplatePayload) {
    const res = await axios({
      url: `${this.baseUrl}/superadmin/exam-header-templates/${id}`,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteTemplate(id: string) {
    const res = await axios({
      url: `${this.baseUrl}/superadmin/exam-header-templates/${id}`,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }
}

export default new ExamTemplateApi();
