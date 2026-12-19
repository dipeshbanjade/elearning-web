import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import LoginApi from "../api/login";
import { getStoredUser, clearStoredUser } from "../helper/helper";
import Loading from "../helper/Loading";
import ImpersonationBanner from "../component/ImpersonationBanner";

interface Props {
  children: ReactNode;
}

export default function UserLayout({ children }: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const user = getStoredUser();

  const fullname = user?.fullname ?? "User";
  const initial = fullname.charAt(0).toUpperCase();

  // Close dropdown on outside click
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // Ctrl/Cmd+K jumps to the search box, same shortcut shown in its placeholder.
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, []);

  const close = () => setOpen(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      if (user?.token) await LoginApi.userLogout(user.token);
    } catch (error) {
      console.log(error);
    }
    clearStoredUser();
    navigate("/");
  };

  if (loggingOut) return <Loading />;

  return (
    <div className="app-layout">
      <ImpersonationBanner />
      {/* ── Navbar ── */}
      <nav className="app-nav">
        <Link to="/dashboard" className="nav-logo">
          <span className="nav-logo-mark">e</span> eLearning
        </Link>

        <div className="nav-search">
          <span className="nav-search-icon">🔍</span>
          <input
            ref={searchRef}
            type="text"
            placeholder="Search subjects, chapters, questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <kbd className="nav-search-kbd">Ctrl K</kbd>
        </div>

        <div className="nav-actions">
          <button
            className="nav-bell-btn"
            type="button"
            title="Notifications"
            aria-label="Notifications"
          >
            🔔
          </button>

          <div className="nav-right" ref={dropdownRef}>
          <button
            className="nav-avatar-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
          >
            <span className="avatar-circle">{initial}</span>
            <span className="avatar-text">
              <span className="avatar-name">{fullname}</span>
              <span className="avatar-role">Learner</span>
            </span>
            <span className={`avatar-chevron ${open ? "open" : ""}`}>▼</span>
          </button>

          {open && (
            <div className="nav-dropdown">
              {/* User info */}
              <div className="dd-user">
                <div className="dd-user-name">{fullname}</div>
                <span className="dd-user-role">{user?.userRole ?? "user"}</span>
              </div>

              {/* Menu */}
              <div className="dd-menu">
                <Link to="/change-password" className="dd-item" onClick={close}>
                  <span className="dd-icon">🔑</span>
                  Change Password
                </Link>

                <div className="dd-divider" />

                <button className="dd-item danger" onClick={handleLogout}>
                  <span className="dd-icon">🚪</span>
                  Log out
                </button>
              </div>
            </div>
          )}
          </div>
        </div>
      </nav>

      {/* ── Page content ── */}
      <main className="app-body">{children}</main>

      {/* ── Footer ── */}
      <footer className="app-footer">
        <Link to="/terms">Terms &amp; Conditions</Link>
        <span className="footer-sep">•</span>
        <Link to="/privacy">Privacy Policy</Link>
        <span className="footer-sep">•</span>
        <Link to="/guidance">Guidance</Link>
        <span className="footer-sep">•</span>
        <Link to="/report">Report a Violation</Link>
        <span className="footer-copy">
          © {new Date().getFullYear()} eLearning. All rights reserved.
        </span>
      </footer>
    </div>
  );
}
