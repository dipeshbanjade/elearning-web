import axios from "axios";
import { getStoredUser } from "../../helper/helper";
import type { ExamHeaderField, ExamSection } from "../types";

interface TemplatePayload {
  name: string;
  fields: ExamHeaderField[];
  sections: ExamSection[];
}

class TemplateApi {
  baseUrl: string = import.meta.env.VITE_BASEAPI || "http://localhost:8093/api";

  private authHeaders() {
    const token = getStoredUser()?.token;
    return { Authorization: `Bearer ${token}` };
  }

  async fetchTemplates() {
    const res = await axios({
      url: `${this.baseUrl}/exam/templates`,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchTemplateById(id: string) {
    const res = await axios({
      url: `${this.baseUrl}/exam/templates/${id}`,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async createTemplate(data: TemplatePayload) {
    const res = await axios({
      url: `${this.baseUrl}/exam/templates`,
      method: "post",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updateTemplate(id: string, data: TemplatePayload) {
    const res = await axios({
      url: `${this.baseUrl}/exam/templates/${id}`,
      method: "patch",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteTemplate(id: number) {
    const res = await axios({
      url: `${this.baseUrl}/exam/templates/${id}`,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }
}

export default new TemplateApi();
