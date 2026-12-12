import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginApi from "../api/login";
import { useToast } from "../component/Toast";

export default function ChangePassword() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    try {
      setSaving(true);
      const response = await LoginApi.changePassword(oldPassword, newPassword);
      if (!response?.success) {
        const message = response?.message ?? "Could not change your password.";
        setError(message);
        showToast(message, "error");
        return;
      }
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Your password was changed successfully.");
      showToast("Your password was changed successfully.");
    } catch (requestError) {
      console.error(requestError);
      const message = "Could not change your password. Please try again.";
      setError(message);
      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="d-flex justify-content-center py-4 py-md-5">
      <div
        className="bg-white border rounded-3 p-4 p-md-5 w-100"
        style={{
          maxWidth: 520,
          boxShadow: "0 12px 35px rgba(15, 23, 42, .08)",
        }}
      >
        <div className="mb-4">
          <p className="text-uppercase text-muted small fw-semibold mb-2">
            Account security
          </p>
          <h1 className="h3 mb-2">Change password</h1>
          <p className="text-muted mb-0">
            Choose a new password to keep your learner account secure.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="current-password" className="form-label">
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              className="form-control"
              value={oldPassword}
              onChange={(event) => setOldPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="new-password" className="form-label">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
            />
            <div className="form-text">Use at least 6 characters.</div>
          </div>

          <div className="mb-4">
            <label htmlFor="confirm-password" className="form-label">
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              className="form-control"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}
          {message && <div className="alert alert-success py-2">{message}</div>}

          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-light"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Changing..." : "Change password"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
