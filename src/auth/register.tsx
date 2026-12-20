import { useState } from "react";
import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import {
  checkEmail,
  checkPassword,
  storeAppDataInLocalstorage,
  setStoredUser,
  getOrCreateDeviceId,
} from "../helper/helper";
import LoginApi from "../api/login";
import companyProfileApi from "../api/companyProfileApi";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useToast } from "../component/Toast";

export default function Register() {
  const [formData, setFormData] = useState({
    fullname: "",
    username: "",
    password: "",
    catId: "",
    confirmPassword: "",
  });

  const [error, setError] = useState({
    fullnameErr: "",
    usernameErr: "",
    passwordErr: "",
    confirmPasswordErr: "",
    catIdError: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState<boolean | null>(
    null,
  );
  const [companyName, setCompanyName] = useState("");
  const [tagline, setTagline] = useState("");
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    storeAppDataInLocalstorage()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    companyProfileApi
      .fetchPublicSettings()
      .then((res) => {
        setRegistrationOpen(res?.data?.allowLearnerRegistration ?? true);
        setCompanyName(res?.data?.schoolName ?? "");
        setTagline(res?.data?.tagline ?? "");
      })
      // Fail open — a broken settings fetch shouldn't lock everyone out.
      .catch(() => setRegistrationOpen(true));
  }, []);

  const brandName = companyName || "eLearning";

  const set = (field: string, value: string) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (!validate()) return;
    setFormError("");
    try {
      setSubmitting(true);
      const register = await LoginApi.userRegister({
        username: formData.username,
        password: formData.password,
        catId: formData.catId,
        confirmPassword: formData.confirmPassword,
        fullname: formData.fullname,
        deviceId: getOrCreateDeviceId(),
      });
      if (register?.loginUser) {
        setStoredUser(register.loginUser);
        if (register.loginUser.loginStep === 1) navigate("/login-step");
        return;
      }
      const message = Array.isArray(register?.message)
        ? register.message.join(", ")
        : register?.message;
      const errorMessage = message || "Could not create your account.";
      setFormError(errorMessage);
      showToast(errorMessage, "error");
    } catch (err) {
      console.error("Registration failed", err);
      const errorMessage = "Something went wrong. Please try again.";
      setFormError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const validate = () => {
    const next = {
      fullnameErr: "",
      usernameErr: "",
      passwordErr: "",
      confirmPasswordErr: "",
      catIdError: "",
    };
    let ok = true;

    if (formData.fullname.trim().length < 3) {
      next.fullnameErr = "Full name must be at least 3 characters";
      ok = false;
    }
    if (!checkEmail(formData.username)) {
      next.usernameErr = "Enter a valid email address";
      ok = false;
    }
    if (!checkPassword(formData.password)) {
      next.passwordErr = "Password must be 6–16 characters";
      ok = false;
    }
    if (formData.password !== formData.confirmPassword) {
      next.confirmPasswordErr = "Passwords do not match";
      ok = false;
    }
    if (!formData.catId) {
      next.catIdError = "Please select a category";
      ok = false;
    }

    setError(next);
    return ok;
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="brand-inner">
          <div className="brand-logo">{brandName}</div>

          <div className="brand-middle">
            <h2
              className={`brand-headline ${tagline.length > 60 ? "brand-headline--long" : ""}`}
            >
              {tagline || "Start your learning journey today."}
            </h2>

            {categories.length > 0 && (
              <div className="brand-offer">
                <h3 className="brand-offer-title">What we offer</h3>
                <div className="offer-categories">
                  {categories.map((cat) => (
                    <div className="offer-category" key={cat.id}>
                      <span className="offer-category-name">{cat.name}</span>
                      {cat.subCategories?.map((sub: any) => (
                        <span className="offer-chip" key={sub.id}>
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-panel-inner">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo-mobile">{brandName}</div>

            {tagline && (
              <div className="auth-mobile-intro">
                <p className="auth-mobile-tagline">{tagline}</p>
              </div>
            )}

            <h1>Create account</h1>
            <p>It's free and only takes a minute</p>
          </div>

          {registrationOpen === false ? (
            <div className="auth-form-error">
              <span>
                <AlertTriangle size={14} />
              </span>{" "}
              Registration is currently closed. Please contact your school
              administrator, or <a href="/">sign in</a> if you already have an
              account.
            </div>
          ) : (
            <>
              {formError && (
                <div className="auth-form-error">
                  <span>
                    <AlertTriangle size={14} />
                  </span>{" "}
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="auth-field">
                  <label htmlFor="fullname">Full name</label>
                  <input
                    id="fullname"
                    type="text"
                    placeholder="Dipesh Banjade"
                    value={formData.fullname}
                    onChange={(e) => set("fullname", e.target.value)}
                    className={error.fullnameErr ? "is-error" : ""}
                  />
                  {error.fullnameErr && (
                    <span className="field-error">
                      <AlertTriangle size={12} /> {error.fullnameErr}
                    </span>
                  )}
                </div>

                <div className="auth-field">
                  <label htmlFor="username">Email address</label>
                  <input
                    id="username"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.username}
                    onChange={(e) => set("username", e.target.value)}
                    className={error.usernameErr ? "is-error" : ""}
                  />
                  {error.usernameErr && (
                    <span className="field-error">
                      <AlertTriangle size={12} /> {error.usernameErr}
                    </span>
                  )}
                </div>

                <div className="auth-row">
                  <div className="auth-field">
                    <label htmlFor="password">Password</label>
                    <div className="auth-password-wrap">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => set("password", e.target.value)}
                        className={error.passwordErr ? "is-error" : ""}
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {error.passwordErr && (
                      <span className="field-error">
                        <AlertTriangle size={12} /> {error.passwordErr}
                      </span>
                    )}
                  </div>

                  <div className="auth-field">
                    <label htmlFor="confirmPassword">Confirm password</label>
                    <div className="auth-password-wrap">
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={(e) =>
                          set("confirmPassword", e.target.value)
                        }
                        className={error.confirmPasswordErr ? "is-error" : ""}
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                    {error.confirmPasswordErr && (
                      <span className="field-error">
                        <AlertTriangle size={12} /> {error.confirmPasswordErr}
                      </span>
                    )}
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="catId">Category</label>
                  <select
                    id="catId"
                    value={formData.catId}
                    onChange={(e) => set("catId", e.target.value)}
                    className={error.catIdError ? "is-error" : ""}
                  >
                    <option value="">Select a category…</option>
                    {categories.map((cat: any) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {error.catIdError && (
                    <span className="field-error">
                      <AlertTriangle size={12} /> {error.catIdError}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  className="auth-btn"
                  disabled={submitting || registrationOpen === null}
                >
                  {submitting ? "Creating account..." : "Create account"}
                </button>
              </form>
            </>
          )}

          <div className="auth-switch">
            Already have an account?<a href="/">Sign in</a>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="auth-mobile-footer">
            <span className="auth-mobile-footer-title">What we offer</span>
            <div className="auth-mobile-footer-categories">
              {categories.map((cat) => (
                <div className="auth-mobile-footer-category" key={cat.id}>
                  <span className="auth-mobile-footer-category-name">
                    {cat.name}
                  </span>
                  {cat.subCategories?.map((sub: any) => (
                    <span className="auth-mobile-footer-chip" key={sub.id}>
                      {sub.name}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
