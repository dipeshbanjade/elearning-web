import axios from "axios";
import { getStoredUser } from "../helper/helper";

export interface AdditionalSetting {
  key: string;
  value: string;
}

export interface CompanyProfile {
  id?: number;
  logo: string;
  schoolName: string;
  tagline: string;
  establishedDate: string;
  registrationNumber: string;
  email: string;
  phoneNumber: string;
  landlineNumber: string;
  website: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  gmailAddress: string;
  gmailAppPassword: string;
  llmProvider: string;
  llmApiKey: string;
  googleMeetConnected: boolean;
  googleAccountEmail: string;
  additionalSettings: AdditionalSetting[];
  termsAndConditions: string;
  privacyPolicy: string;
  guidance: string;
  allowLearnerRegistration: boolean;
  restrictDeviceRegistration: boolean;
}

export interface CompanyPublicSettings {
  allowLearnerRegistration: boolean;
  schoolName: string;
  tagline: string;
  logo: string;
}

class CompanyProfileApi {
  baseUrl: string = import.meta.env.VITE_BASEAPI || "http://localhost:8093/api";

  private authHeaders() {
    const token = getStoredUser()?.token;
    return { Authorization: `Bearer ${token}` };
  }

  async fetchProfile() {
    const res = await axios({
      url: `${this.baseUrl}/company-profile`,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  async saveProfile(data: Partial<CompanyProfile>) {
    const res = await axios({
      url: `${this.baseUrl}/company-profile`,
      method: "put",
      data,
      headers: this.authHeaders(),
    });
    return res?.data;
  }

  // Unauthenticated — safe for the public register page to call before
  // the visitor has any account.
  async fetchPublicSettings() {
    const res = await axios({
      url: `${this.baseUrl}/company-profile/public`,
      method: "get",
    });
    return res?.data;
  }

  async getGoogleConnectUrl() {
    const res = await axios({
      url: `${this.baseUrl}/company-profile/google/connect-url`,
      method: "get",
      headers: this.authHeaders(),
    });
    return res?.data as { success: boolean; url: string };
  }

  async disconnectGoogle() {
    const res = await axios({
      url: `${this.baseUrl}/company-profile/google/disconnect`,
      method: "post",
      headers: this.authHeaders(),
    });
    return res?.data;
  }
}

export default new CompanyProfileApi();
