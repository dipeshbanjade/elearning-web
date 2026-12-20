import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import { checkEmail, checkPassword, setStoredUser } from "../helper/helper";
import LoginApi from "../api/login";
import companyProfileApi from "../api/companyProfileApi";
import Loading from "../helper/Loading";
import { useToast } from "../component/Toast";

interface ErrorState {
  usernameErr: string;
  passwordErr: string;
}

export default function Login() {
  const { showToast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<ErrorState>({
    usernameErr: "",
    passwordErr: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [formError, setFormError] = useState("");
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [offerCategories, setOfferCategories] = useState<
    { id: number; name: string; subCategories?: { id: number; name: string }[] }[]
  >([]);
  const [companyName, setCompanyName] = useState("");
  const [tagline, setTagline] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    LoginApi.getAppData().then((res) => {
      if (res?.success) {
        localStorage.setItem("sector", JSON.stringify(res.data));
        setOfferCategories(Array.isArray(res.data) ? res.data : []);
      }
    });
  }, []);

  useEffect(() => {
    companyProfileApi
      .fetchPublicSettings()
      .then((res) => {
        setRegistrationOpen(res?.data?.allowLearnerRegistration ?? true);
        setCompanyName(res?.data?.schoolName ?? "");
        setTagline(res?.data?.tagline ?? "");
      })
      .catch(() => setRegistrationOpen(true));
  }, []);

  const brandName = companyName || "eLearning";

  const formValidation = () => {
    let isValid = true;
    const next: ErrorState = { usernameErr: "", passwordErr: "" };
    if (!checkEmail(username)) {
      next.usernameErr = "Invalid email address";
      isValid = false;
    }
    if (!checkPassword(password)) {
      next.passwordErr = "Password must be 6–16 characters";
      isValid = false;
    }
    setError(next);
    return isValid;
  };

  const handleSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (!formValidation()) return;
    setFormError("");
    try {
      setLoggingIn(true);
      const login = await LoginApi.userLogin(username, password);
      if (login?.loginUser) {
        // merge top-level token in case backend separates it from the user object
        const userData = {
          ...login.loginUser,
          token: login.loginUser.token ?? login.token,
          subjectList: login?.subjectList || [],
        };
        setStoredUser(userData);
        if (userData.userRole === "user" && userData.isApproved === false) {
          showToast(
            "Login successful. Your account is still awaiting superadmin approval — access will end after your first day.",
          );
        } else {
          showToast("Login successful.");
        }
        if (userData.userRole === "sup") {
          navigate("/admin");
        } else if (userData.userRole === "teacher") {
          navigate("/teacher");
        } else if (userData.loginStep === 1) {
          navigate("/login-step");
        } else {
          navigate("/dashboard");
        }
        // Left loggingIn true on purpose — this component unmounts on
        // navigation, so there's no "form flashes back" moment to avoid.
        return;
      }
      const message = Array.isArray(login?.message)
        ? login.message.join(", ")
        : login?.message;
      const errorMessage = message || "Invalid email or password.";
      setFormError(errorMessage);
      showToast(errorMessage, "error");
      setLoggingIn(false);
    } catch (err) {
      console.error("Login failed:", err);
      const errorMessage = "Something went wrong. Please try again.";
      setFormError(errorMessage);
      showToast(errorMessage, "error");
      setLoggingIn(false);
    }
  };

  if (loggingIn) return <Loading />;

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="brand-inner">
          <div className="brand-logo">{brandName}</div>

          <div className="brand-middle">
            <h2
              className={`brand-headline ${tagline.length > 60 ? "brand-headline--long" : ""}`}
            >
              {tagline || "Learn smarter, grow faster."}
            </h2>

            {offerCategories.length > 0 && (
              <div className="brand-offer">
                <h3 className="brand-offer-title">What we offer</h3>
                <div className="offer-categories">
                  {offerCategories.map((cat) => (
                    <div className="offer-category" key={cat.id}>
                      <span className="offer-category-name">{cat.name}</span>
                      {cat.subCategories?.map((sub) => (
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

            <h1>Welcome back</h1>
            <p>Sign in to continue to your dashboard</p>
          </div>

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
              <label htmlFor="username">Email address</label>
              <input
                id="username"
                type="email"
                placeholder="you@example.com"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={error.usernameErr ? "is-error" : ""}
              />
              {error.usernameErr && (
                <span className="field-error">
                  <AlertTriangle size={12} /> {error.usernameErr}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="auth-password-wrap">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={error.passwordErr ? "is-error" : ""}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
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

            <div className="auth-forgot">
              <a href="/forgot-password">Forgot password?</a>
            </div>

            <button type="submit" className="auth-btn">
              Sign in
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account?
            {registrationOpen ? (
              <a href="/register">Create one</a>
            ) : (
              <span
                className="auth-switch-disabled"
                title="The administrator has turned off online registration"
              >
                Create one
              </span>
            )}
          </div>
          {!registrationOpen && (
            <p className="auth-switch-note">
              Online registration has been turned off by the administrator.
            </p>
          )}
        </div>

        {offerCategories.length > 0 && (
          <div className="auth-mobile-footer">
            <span className="auth-mobile-footer-title">What we offer</span>
            <div className="auth-mobile-footer-categories">
              {offerCategories.map((cat) => (
                <div className="auth-mobile-footer-category" key={cat.id}>
                  <span className="auth-mobile-footer-category-name">
                    {cat.name}
                  </span>
                  {cat.subCategories?.map((sub) => (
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
