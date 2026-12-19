import { useNavigate } from "react-router-dom";
import { Eye, Undo2 } from "lucide-react";
import {
  getImpersonatorUser,
  getStoredUser,
  setStoredUser,
  clearImpersonatorUser,
} from "../helper/helper";

// Shown inside the Teacher and Learner layouts only while a superadmin is
// viewing the system through "Login as" — lets them get back to their own
// admin session without logging in again.
export default function ImpersonationBanner() {
  const navigate = useNavigate();
  const impersonator = getImpersonatorUser();
  if (!impersonator) return null;

  const current = getStoredUser();

  const handleReturn = () => {
    setStoredUser(impersonator);
    clearImpersonatorUser();
    navigate("/admin");
  };

  return (
    <div className="impersonation-banner">
      <span>
        <Eye size={14} /> Viewing as{" "}
        <strong>{current?.fullname ?? "this account"}</strong> — signed in as{" "}
        {impersonator.fullname}
      </span>
      <button
        type="button"
        className="impersonation-banner-btn"
        onClick={handleReturn}
      >
        <Undo2 size={13} /> Return to Superadmin
      </button>
    </div>
  );
}
