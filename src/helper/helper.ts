import LoginApi from "../api/login";

const USER_STORAGE_KEY = "user";
const IMPERSONATOR_STORAGE_KEY = "impersonatorUser";

// Shape of whatever we get back from login/register and stash in localStorage.
// Fields beyond these vary a bit by endpoint, so extra keys are tolerated.
export interface StoredUser {
  token: string;
  fullname: string;
  userRole: string;
  loginStep: number;
  subCategoryId?: string;
  [key: string]: unknown;
}

export const getStoredUser = (): StoredUser | null => {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    console.log(JSON.parse(raw), "users");
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
};

export const setStoredUser = (user: StoredUser) => {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
};

export const clearStoredUser = () => {
  localStorage.removeItem(USER_STORAGE_KEY);
  localStorage.removeItem(IMPERSONATOR_STORAGE_KEY);
};

// While a superadmin is using "Login as" to view the system as a teacher
// or learner, their own session is stashed here so a "Return to
// Superadmin" button can restore it without asking them to log in again.
export const getImpersonatorUser = (): StoredUser | null => {
  const raw = localStorage.getItem(IMPERSONATOR_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
};

export const setImpersonatorUser = (user: StoredUser) => {
  localStorage.setItem(IMPERSONATOR_STORAGE_KEY, JSON.stringify(user));
};

export const clearImpersonatorUser = () => {
  localStorage.removeItem(IMPERSONATOR_STORAGE_KEY);
};

export const checkEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const checkPassword = (password: string) => {
  return password.length >= 6 && password.length <= 16;
};

const DEVICE_ID_KEY = "deviceId";

// Browsers never expose a real MAC address to JS — this is the closest
// practical stand-in: a random ID persisted per-browser, sent at
// registration so the backend can reject a second account from the same
// device. Not foolproof (cleared storage / another browser resets it),
// but stops casual repeat sign-ups.
export const getOrCreateDeviceId = (): string => {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `device-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
    return id;
  } catch {
    return `device-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
};

// Pulls the backend's { message } out of an Axios error so toasts show the
// real reason (e.g. "Email already exists") instead of a generic fallback.
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { message?: unknown } } })
      .response;
    const message = response?.data?.message;
    if (typeof message === "string" && message) return message;
    if (Array.isArray(message) && message.length) return message.join(", ");
  }
  return fallback;
};

export const storeAppDataInLocalstorage = async (): Promise<any | null> => {
  const cached = localStorage.getItem("sector");
  if (cached) {
    return JSON.parse(cached);
  }
  try {
    const res = await LoginApi.getAppData();
    if (res?.success) {
      localStorage.setItem("sector", JSON.stringify(res.data));
      return res.data;
    }
  } catch (error) {
    console.log(error);
  }

  return null;
};
