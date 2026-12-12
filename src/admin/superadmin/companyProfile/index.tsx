import { useCallback, useEffect, useState } from "react";
import companyProfileApi, {
  type AdditionalSetting,
  type CompanyProfile,
} from "../../../api/companyProfileApi";
import { getErrorMessage } from "../../../helper/helper";
import { useToast } from "../../../component/Toast";
import Loading from "../../../helper/Loading";
import RichTextEditor from "../../../component/RichTextEditor";

type Tab = "basic" | "settings" | "legal";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

const emptyProfile: CompanyProfile = {
  logo: "",
  schoolName: "",
  tagline: "",
  establishedDate: "",
  registrationNumber: "",
  email: "",
  phoneNumber: "",
  landlineNumber: "",
  website: "",
  address: "",
  city: "",
  state: "",
  country: "",
  postalCode: "",
  gmailAddress: "",
  gmailAppPassword: "",
  llmProvider: "",
  llmApiKey: "",
  googleMeetConnected: false,
  googleAccountEmail: "",
  additionalSettings: [],
  termsAndConditions: "",
  privacyPolicy: "",
  guidance: "",
  allowLearnerRegistration: true,
  restrictDeviceRegistration: true,
};

export default function CompanyProfilePage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>("basic");
  const [profile, setProfile] = useState<CompanyProfile>(emptyProfile);
  const [showGmailPw, setShowGmailPw] = useState(false);
  const [showLlmKey, setShowLlmKey] = useState(false);
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [disconnectingGoogle, setDisconnectingGoogle] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const res = await companyProfileApi.fetchProfile();
      if (res?.data) {
        setProfile({
          ...emptyProfile,
          ...res.data,
          establishedDate: res.data.establishedDate
            ? String(res.data.establishedDate).slice(0, 10)
            : "",
        });
      }
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not load company profile."), "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await loadProfile();
    })();
    return () => {
      ignore = true;
    };
  }, [loadProfile]);

  // The Google OAuth flow leaves the SPA entirely and comes back via a
  // full-page redirect from the backend's callback, which tags the URL
  // with one of these instead of being able to call back into React state.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("googleMeetConnected")) {
      showToast("Google account connected successfully.");
    } else if (params.has("googleMeetError")) {
      showToast("Could not connect the Google account. Please try again.", "error");
    } else {
      return;
    }
    window.history.replaceState({}, "", window.location.pathname);
  }, [showToast]);

  const handleConnectGoogle = async () => {
    try {
      setConnectingGoogle(true);
      const res = await companyProfileApi.getGoogleConnectUrl();
      if (res?.url) {
        window.location.href = res.url;
      }
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not start Google connect."), "error");
      setConnectingGoogle(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    try {
      setDisconnectingGoogle(true);
      await companyProfileApi.disconnectGoogle();
      showToast("Google account disconnected.");
      await loadProfile();
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not disconnect Google account."), "error");
    } finally {
      setDisconnectingGoogle(false);
    }
  };

  const setField = <K extends keyof CompanyProfile>(
    field: K,
    value: CompanyProfile[K],
  ) => setProfile((prev) => ({ ...prev, [field]: value }));

  const handleLogoFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_LOGO_BYTES) {
      showToast("Logo is too large — please use one under 2MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setField("logo", String(reader.result ?? ""));
    reader.readAsDataURL(file);
  };

  const updateSetting = (index: number, patch: Partial<AdditionalSetting>) => {
    setProfile((prev) => ({
      ...prev,
      additionalSettings: prev.additionalSettings.map((setting, i) =>
        i === index ? { ...setting, ...patch } : setting,
      ),
    }));
  };

  const addSetting = () =>
    setField("additionalSettings", [
      ...profile.additionalSettings,
      { key: "", value: "" },
    ]);

  const removeSetting = (index: number) =>
    setField(
      "additionalSettings",
      profile.additionalSettings.filter((_, i) => i !== index),
    );

  const handleSave = async () => {
    if (!profile.schoolName.trim()) {
      showToast("Please enter the school / institute name.", "error");
      setTab("basic");
      return;
    }
    try {
      setSaving(true);
      const res = await companyProfileApi.saveProfile(profile);
      if (res?.data) {
        setProfile({
          ...emptyProfile,
          ...res.data,
          establishedDate: res.data.establishedDate
            ? String(res.data.establishedDate).slice(0, 10)
            : "",
        });
      }
      showToast("Company profile saved successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not save company profile."), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="page-title mb-1">Company Profile</h1>
      <p className="text-muted mb-3">
        Your institute's details, integration keys, and legal documents —
        shown across the platform.
      </p>

      <ul className="nav nav-tabs chapter-nav-tabs mb-3">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === "basic" ? "active" : ""}`}
            onClick={() => setTab("basic")}
          >
            Basic Information
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === "settings" ? "active" : ""}`}
            onClick={() => setTab("settings")}
          >
            Settings
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === "legal" ? "active" : ""}`}
            onClick={() => setTab("legal")}
          >
            Terms &amp; Policies
          </button>
        </li>
      </ul>

      {tab === "basic" && (
        <div className="company-profile-panel">
          <div className="mb-3">
            <label className="form-label">Logo</label>
            <div className="d-flex align-items-center gap-3">
              {profile.logo && (
                <img
                  src={profile.logo}
                  alt="Logo"
                  className="company-profile-logo-preview"
                />
              )}
              <input
                type="file"
                accept="image/*"
                className="form-control"
                style={{ maxWidth: 320 }}
                onChange={(e) => handleLogoFile(e.target.files?.[0])}
              />
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">School / Institute Name</label>
              <input
                type="text"
                className="form-control"
                value={profile.schoolName}
                onChange={(e) => setField("schoolName", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Tagline / Motto</label>
              <input
                type="text"
                className="form-control"
                value={profile.tagline}
                onChange={(e) => setField("tagline", e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Established Date</label>
              <input
                type="date"
                className="form-control"
                value={profile.establishedDate}
                onChange={(e) => setField("establishedDate", e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Registration / Affiliation No.</label>
              <input
                type="text"
                className="form-control"
                value={profile.registrationNumber}
                onChange={(e) =>
                  setField("registrationNumber", e.target.value)
                }
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={profile.email}
                onChange={(e) => setField("email", e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="form-control"
                value={profile.phoneNumber}
                onChange={(e) => setField("phoneNumber", e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Landline Number</label>
              <input
                type="text"
                className="form-control"
                value={profile.landlineNumber}
                onChange={(e) => setField("landlineNumber", e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Website</label>
              <input
                type="text"
                className="form-control"
                placeholder="https://..."
                value={profile.website}
                onChange={(e) => setField("website", e.target.value)}
              />
            </div>

            <div className="col-12">
              <label className="form-label">Address</label>
              <textarea
                className="form-control"
                rows={2}
                value={profile.address}
                onChange={(e) => setField("address", e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-control"
                value={profile.city}
                onChange={(e) => setField("city", e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">State</label>
              <input
                type="text"
                className="form-control"
                value={profile.state}
                onChange={(e) => setField("state", e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Country</label>
              <input
                type="text"
                className="form-control"
                value={profile.country}
                onChange={(e) => setField("country", e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Postal Code</label>
              <input
                type="text"
                className="form-control"
                value={profile.postalCode}
                onChange={(e) => setField("postalCode", e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="company-profile-panel">
          <h2 className="sa-section-title mt-0">Registration</h2>
          <div className="form-check form-switch mb-4">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              id="allow-learner-registration"
              checked={profile.allowLearnerRegistration}
              onChange={(e) =>
                setField("allowLearnerRegistration", e.target.checked)
              }
            />
            <label
              className="form-check-label"
              htmlFor="allow-learner-registration"
            >
              Allow learners to self-register
            </label>
            <div className="form-text">
              When off, the public register page is closed and new learner
              sign-ups are rejected. Admin/teacher-created accounts are
              never affected by this.
            </div>
          </div>

          <div className="form-check form-switch mb-4">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              id="restrict-device-registration"
              checked={profile.restrictDeviceRegistration}
              onChange={(e) =>
                setField("restrictDeviceRegistration", e.target.checked)
              }
            />
            <label
              className="form-check-label"
              htmlFor="restrict-device-registration"
            >
              Limit one account per device
            </label>
            <div className="form-text">
              When on, a device that has already been used to register an
              account is blocked from registering another — "This device has
              already been used to register an account." When off, that
              check is skipped and the same device can register freely.
            </div>
          </div>

          <h2 className="sa-section-title">Google Meet</h2>
          <div className="mb-4">
            {profile.googleMeetConnected ? (
              <div className="d-flex align-items-center gap-3">
                <span>
                  Connected as <strong>{profile.googleAccountEmail}</strong>
                </span>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={handleDisconnectGoogle}
                  disabled={disconnectingGoogle}
                >
                  {disconnectingGoogle ? "Disconnecting…" : "Disconnect"}
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleConnectGoogle}
                  disabled={connectingGoogle}
                >
                  {connectingGoogle ? "Redirecting…" : "Connect Google Account"}
                </button>
                <div className="form-text">
                  Connect a Google account so teachers can create Google
                  Meet live classes for subjects you enable below.
                </div>
              </div>
            )}
          </div>

          <h2 className="sa-section-title">Email (Gmail)</h2>
          <div className="row g-3 mb-2">
            <div className="col-md-6">
              <label className="form-label">Gmail Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="notifications@gmail.com"
                value={profile.gmailAddress}
                onChange={(e) => setField("gmailAddress", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Gmail App Password</label>
              <div className="input-group">
                <input
                  type={showGmailPw ? "text" : "password"}
                  className="form-control"
                  value={profile.gmailAppPassword}
                  onChange={(e) =>
                    setField("gmailAppPassword", e.target.value)
                  }
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowGmailPw((v) => !v)}
                >
                  {showGmailPw ? "Hide" : "Show"}
                </button>
              </div>
              <div className="form-text">
                Use a Gmail App Password, not your normal account password.
              </div>
            </div>
          </div>

          <h2 className="sa-section-title">AI / LLM</h2>
          <div className="row g-3 mb-2">
            <div className="col-md-6">
              <label className="form-label">Provider</label>
              <select
                className="form-select"
                value={profile.llmProvider}
                onChange={(e) => setField("llmProvider", e.target.value)}
              >
                <option value="">Select provider</option>
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="openai">OpenAI</option>
                <option value="gemini">Google Gemini</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">API Key</label>
              <div className="input-group">
                <input
                  type={showLlmKey ? "text" : "password"}
                  className="form-control"
                  value={profile.llmApiKey}
                  onChange={(e) => setField("llmApiKey", e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowLlmKey((v) => !v)}
                >
                  {showLlmKey ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between mt-4 mb-2">
            <h2 className="sa-section-title mb-0">Other Settings</h2>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={addSetting}
            >
              + Add Setting
            </button>
          </div>
          {profile.additionalSettings.length === 0 ? (
            <p className="text-muted small">
              Add any other key/value settings your platform needs (e.g. an
              SMS API key, a payment gateway key).
            </p>
          ) : (
            profile.additionalSettings.map((setting, index) => (
              <div className="row g-2 mb-2" key={index}>
                <div className="col-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Key"
                    value={setting.key}
                    onChange={(e) =>
                      updateSetting(index, { key: e.target.value })
                    }
                  />
                </div>
                <div className="col-7">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Value"
                    value={setting.value}
                    onChange={(e) =>
                      updateSetting(index, { value: e.target.value })
                    }
                  />
                </div>
                <div className="col-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger w-100"
                    aria-label={`Remove ${setting.key || "setting"}`}
                    onClick={() => removeSetting(index)}
                  >
                    &times;
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "legal" && (
        <div className="company-profile-panel">
          <div className="mb-4">
            <label className="form-label">Terms &amp; Conditions</label>
            <RichTextEditor
              value={profile.termsAndConditions}
              onChange={(value) => setField("termsAndConditions", value)}
              placeholder="Write your terms and conditions..."
            />
          </div>
          <div className="mb-4">
            <label className="form-label">Privacy Policy</label>
            <RichTextEditor
              value={profile.privacyPolicy}
              onChange={(value) => setField("privacyPolicy", value)}
              placeholder="Write your privacy policy..."
            />
          </div>
          <div className="mb-2">
            <label className="form-label">Guidance</label>
            <RichTextEditor
              value={profile.guidance}
              onChange={(value) => setField("guidance", value)}
              placeholder="Write guidance / help content for your users..."
            />
          </div>
        </div>
      )}

      <button
        type="button"
        className="btn btn-success mt-3"
        onClick={handleSave}
        disabled={saving}
      >
        {saving ? "Saving…" : "Save Company Profile"}
      </button>
    </div>
  );
}
