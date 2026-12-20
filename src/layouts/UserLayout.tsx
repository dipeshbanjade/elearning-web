import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import {
  Bell,
  BookOpen,
  ChevronDown,
  HelpCircle,
  KeyRound,
  Library,
  LogOut,
  Search,
  X,
} from "lucide-react";
import LoginApi from "../api/login";
import { getStoredUser, clearStoredUser } from "../helper/helper";
import Loading from "../helper/Loading";
import ImpersonationBanner from "../component/ImpersonationBanner";
import { useSearchItems, type SearchResultItem } from "../context/SearchContext";

const RESULT_ICON: Record<SearchResultItem["type"], typeof BookOpen> = {
  subject: Library,
  chapter: BookOpen,
  question: HelpCircle,
};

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
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { items: searchIndex } = useSearchItems();

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return searchIndex
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [search, searchIndex]);

  // Close the results dropdown (and the mobile search panel) on outside
  // click, same pattern as the avatar dropdown below.
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // There's no room for the search bar in the mobile header itself — the
  // toggle button opens it as a full-width panel docked under the nav,
  // and focuses it so typing works immediately.
  useEffect(() => {
    if (mobileSearchOpen) searchRef.current?.focus();
  }, [mobileSearchOpen]);

  const selectSearchResult = (item: SearchResultItem) => {
    item.action();
    setSearch("");
    setSearchOpen(false);
    setMobileSearchOpen(false);
    searchRef.current?.blur();
  };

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

        <div
          className={`nav-search ${mobileSearchOpen ? "mobile-open" : ""}`}
          ref={searchBoxRef}
        >
          <span className="nav-search-icon">
            <Search size={15} />
          </span>
          <input
            ref={searchRef}
            type="text"
            placeholder="Search subjects, chapters, questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setSearchOpen(false);
                setMobileSearchOpen(false);
                searchRef.current?.blur();
              } else if (e.key === "Enter" && searchResults[0]) {
                selectSearchResult(searchResults[0]);
              }
            }}
          />
          {/* "Ctrl K" only makes sense with a keyboard — on the mobile
              panel (no physical shortcut) a close button belongs there
              instead. */}
          <kbd className="nav-search-kbd">Ctrl K</kbd>
          <button
            type="button"
            className="nav-search-close-btn"
            aria-label="Close search"
            onClick={() => {
              setSearchOpen(false);
              setMobileSearchOpen(false);
            }}
          >
            <X size={16} />
          </button>

          {searchOpen && search.trim() && (
            <div className="nav-search-dropdown">
              {searchResults.length === 0 ? (
                <div className="nav-search-empty">
                  No matches for "{search.trim()}"
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="nav-search-result"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectSearchResult(item)}
                  >
                    <span className="nav-search-result-icon">
                      {(() => {
                        const Icon = RESULT_ICON[item.type];
                        return <Icon size={15} />;
                      })()}
                    </span>
                    <span className="nav-search-result-text">
                      <span className="nav-search-result-label">
                        {item.label}
                      </span>
                      <span className="nav-search-result-subtitle">
                        {item.subtitle}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="nav-actions">
          <button
            className="nav-search-toggle-btn"
            type="button"
            title="Search"
            aria-label="Search"
            onClick={() => setMobileSearchOpen((o) => !o)}
          >
            <Search size={16} />
          </button>

          <button
            className="nav-bell-btn"
            type="button"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={16} />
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
            <span className={`avatar-chevron ${open ? "open" : ""}`}>
              <ChevronDown size={13} />
            </span>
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
                  <span className="dd-icon">
                    <KeyRound size={15} />
                  </span>
                  Change Password
                </Link>

                <div className="dd-divider" />

                <button className="dd-item danger" onClick={handleLogout}>
                  <span className="dd-icon">
                    <LogOut size={15} />
                  </span>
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
