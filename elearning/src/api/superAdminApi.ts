import axios from "axios";
import { getStoredUser } from "../helper/helper";

interface CreateUserPayload {
  fullname: string;
  username: string;
  password: string;
  confirmPassword: string;
  catId: string;
  subcatId?: string;
  subsubCatId?: string[];
  userRole: string;
}

interface UpdateUserPayload {
  fullname?: string;
  phoneNo?: string;
  profilePic?: string;
  catId?: string;
  subcatId?: string;
  subsubCatId?: string[];
}

interface TeacherAssignPayload {
  userId: string;
  categoryId: string;
  categoryName: string;
  subCatId: string;
  subCatName: string;
  subjects: { subsubCatId: string; subsubcatName: string }[];
}

interface SubjectPayload {
  subjectName: string;
}

export interface NoticePayload {
  title: string;
  description: string;
  image?: string;
  video?: string;
  tag: "all" | "grade";
  gradeId?: string;
  startDate?: string;
  endDate?: string;
}

class superAdminApi {
  baseUrl: string = import.meta.env.VITE_BASEAPI || "http://localhost:8093/api";

  private authHeaders() {
    const token = getStoredUser()?.token;
    return { Authorization: `Bearer ${token}` };
  }

  async fetchUsersByRole(
    role: string,
    options?: {
      page?: number;
      limit?: number;
      search?: string;
      subCatId?: string;
      catId?: string;
      havePagination?: boolean;
    },
  ) {
    const url = `${this.baseUrl}/fetch-user-by-role/${role}`;
    const res = await axios({
      url,
      method: "get",
      params: {
        page: options?.page,
        limit: options?.limit,
        search: options?.search,
        subCatId: options?.subCatId,
        catId: options?.catId,
        havePagination: options?.havePagination,
      },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  // async fetchUsersByRole(
  //   role: string,
  //   page: number,
  //   limit: number,
  //   search?: string,
  // ) {
  //   const url = `${this.baseUrl}/fetch-user-by-role/${role}`;
  //   const res = await axios({
  //     url: url,
  //     method: "get",
  //     params: { page, limit, search },
  //     headers: this.authHeaders(),
  //   });
  //   return res?.data;
  // }

  // The controller (createUserFromAdmin) is role-agnostic —
  // pass userRole: "teacher" | "user" to create either kind of account.
  async createUser(data: CreateUserPayload) {
    const url = `${this.baseUrl}/create-user-from-admin`;
    const res = await axios({
      url: url,
      method: "post",
      data: data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async getUser(userId: string) {
    const url = `${this.baseUrl}/edit-user/${userId}`;
    const res = await axios({
      url: url,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async updateUser(userId: string, data: UpdateUserPayload) {
    const url = `${this.baseUrl}/update-user/${userId}`;
    const res = await axios({
      url: url,
      method: "patch",
      data: data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deleteUser(userId: string) {
    const url = `${this.baseUrl}/delete-user/${userId}`;
    const res = await axios({
      url: url,
      method: "delete",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async changeLearnerPassword(userId: string, newPassword: string) {
    const url = `${this.baseUrl}/change-user-password/${userId}`;
    const res = await axios({
      url,
      method: "patch",
      data: { newPassword },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async deactivateLearner(userId: string) {
    const url = `${this.baseUrl}/deactivate-user/${userId}`;
    const res = await axios({
      url,
      method: "patch",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async setUserActiveStatus(userId: string, isActive: boolean) {
    const url = `${this.baseUrl}/deactivate-user/${userId}`;
    const res = await axios({
      url,
      method: "patch",
      data: { isActive },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async loginAsUser(userId: string) {
    const url = `${this.baseUrl}/login-as/${userId}`;
    const res = await axios({
      url,
      method: "post",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async approveUser(userId: string, isApproved: boolean = true) {
    const url = `${this.baseUrl}/approve-user/${userId}`;
    const res = await axios({
      url,
      method: "patch",
      data: { isApproved },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async bulkApproveUsers(userIds: string[], isApproved: boolean = true) {
    const url = `${this.baseUrl}/approve-users`;
    const res = await axios({
      url,
      method: "patch",
      data: { userIds, isApproved },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchSubCatSubsubCat(catId: string) {
    // grade and subject
    const url = `${this.baseUrl}/superadmin/fetch-grade-subject/${catId}`;
    const res = await axios({
      url: url,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async assignTeacherGradeSubject(data: TeacherAssignPayload) {
    const url = `${this.baseUrl}/superadmin/assign-teacher-in-grade-subject`;
    const res = await axios({
      url: url,
      method: "post",
      data: data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchAllTeacherAssign() {
    const url = `${this.baseUrl}/superadmin/fetch-all-teacher-assign`;
    const res = await axios({
      url: url,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async removeTeacherAssignment(data: {
    userId: string;
    categoryId: string;
    subCatId: string;
  }) {
    const url = `${this.baseUrl}/superadmin/remove-teacher-assignment`;
    const res = await axios({
      url,
      method: "delete",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async saveSubject(data: SubjectPayload) {
    const url = this.baseUrl + `/superadmin/save-subject-name`;
    const res = await axios({
      method: "post",
      url: url,
      data: data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async editSubject(id: number, data: Partial<SubjectPayload>) {
    const url = this.baseUrl + `/superadmin/subjects/${id}`;
    const res = await axios({
      method: "patch",
      url,
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchSubject(
    page: number,
    limit: number,
    search?: string,
    withPagination?: boolean,
  ) {
    const url = this.baseUrl + `/superadmin/subject-list`;
    const res = await axios({
      method: "get",
      url: url,
      params: { page, limit, search, withPagination },
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async fetchNotices() {
    const res = await axios.get(`${this.baseUrl}/notices/manage`, {
      headers: this.authHeaders(),
    });
    return res.data;
  }

  async createNotice(data: NoticePayload) {
    const res = await axios.post(`${this.baseUrl}/notices`, data, {
      headers: this.authHeaders(),
    });
    return res.data;
  }

  async updateNotice(id: string, data: NoticePayload) {
    const res = await axios.patch(`${this.baseUrl}/notices/${id}`, data, {
      headers: this.authHeaders(),
    });
    return res.data;
  }

  async deleteNotice(id: string) {
    const res = await axios.delete(`${this.baseUrl}/notices/${id}`, {
      headers: this.authHeaders(),
    });
    return res.data;
  }
}

export default new superAdminApi();
