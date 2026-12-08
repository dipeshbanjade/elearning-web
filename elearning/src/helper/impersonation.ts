import type { NavigateFunction } from "react-router-dom";
import superAdminApi from "../api/superAdminApi";
import {
  getStoredUser,
  setStoredUser,
  setImpersonatorUser,
  getErrorMessage,
} from "./helper";

type ShowToast = (message: string, type?: "success" | "error") => void;

// Shared by the Teacher and Learner admin pages' "Login as" button —
// stashes the superadmin's own session so ImpersonationBanner can restore
// it later, then swaps in the target account's session and navigates.
export const loginAsUser = async (
  userId: string,
  targetPath: string,
  navigate: NavigateFunction,
  showToast: ShowToast,
): Promise<void> => {
  try {
    const currentUser = getStoredUser();
    const res = await superAdminApi.loginAsUser(userId);
    if (!res?.loginUser) {
      showToast(res?.message ?? "Could not log in as this account.", "error");
      return;
    }

    if (currentUser) setImpersonatorUser(currentUser);
    setStoredUser({
      ...res.loginUser,
      token: res.loginUser.token ?? res.token,
      subjectList: res?.subjectList || [],
    });
    navigate(targetPath);
  } catch (error) {
    console.error(error);
    showToast(
      getErrorMessage(error, "Could not log in as this account."),
      "error",
    );
  }
};
