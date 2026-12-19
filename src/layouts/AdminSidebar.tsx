import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  BarChart3,
  FileCheck2,
  GraduationCap,
  Home,
  Megaphone,
  Minus,
  Plus,
  Settings,
} from "lucide-react";

interface Props {
  open: boolean;
  collapsed?: boolean;
  onLinkClick: () => void;
}

export default function AdminSidebar({ open, collapsed, onLinkClick }: Props) {
  const location = useLocation();
  const [settingOpen, setSettingOpen] = useState(
    location.pathname.startsWith("/admin/setting"),
  );
  const [teacherOpen, setTeacherOpen] = useState(
    location.pathname.startsWith("/admin/teacher"),
  );
  const [examOpen, setExamOpen] = useState(
    location.pathname.startsWith("/admin/exam"),
  );

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link admin-nav-link ${isActive ? "active" : ""}`;

  return (
    <aside
      className={`bg-white border-end admin-sidebar ${open ? "open" : ""} ${collapsed ? "collapsed" : ""}`}
    >
      <ul className="nav flex-column p-3">
        <li className="nav-item">
          <NavLink to="/admin" end className={linkClass} onClick={onLinkClick}>
            <Home size={16} /> Dashboard
          </NavLink>
        </li>

        <li className="nav-item">
          <button
            type="button"
            className="btn admin-nav-link d-flex align-items-center text-start w-100"
            onClick={() => setSettingOpen((o) => !o)}
          >
            <Settings size={16} /> Setting
            <span className="ms-auto">
              {settingOpen ? <Minus size={14} /> : <Plus size={14} />}
            </span>
          </button>

          {settingOpen && (
            <ul className="nav flex-column ps-4">
              <li className="nav-item">
                <NavLink
                  to="/admin/setting/company-profile"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Company Profile
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/admin/setting/categories"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Categories
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/admin/setting/subcategories"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Subcategories
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/admin/setting/subsubcategories"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Subsubcategories
                </NavLink>
              </li>

              <li className="nav-item">
                <NavLink
                  to="/admin/setting/subject"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Subject
                </NavLink>
              </li>
            </ul>
          )}
        </li>

        <li className="nav-item">
          <button
            type="button"
            className="btn admin-nav-link d-flex align-items-center text-start w-100"
            onClick={() => setTeacherOpen((o) => !o)}
          >
            <GraduationCap size={16} /> Teacher
            <span className="ms-auto">
              {teacherOpen ? <Minus size={14} /> : <Plus size={14} />}
            </span>
          </button>

          {teacherOpen && (
            <ul className="nav flex-column ps-4">
              <li className="nav-item">
                <NavLink
                  to="/admin/teacher/list"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  List
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/admin/teacher/assignment"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Class &amp; Subject Assignment
                </NavLink>
              </li>
            </ul>
          )}
        </li>

        <li className="nav-item">
          <button
            type="button"
            className="btn admin-nav-link d-flex align-items-center text-start w-100"
            onClick={() => setExamOpen((o) => !o)}
          >
            <FileCheck2 size={16} /> Exam
            <span className="ms-auto">
              {examOpen ? <Minus size={14} /> : <Plus size={14} />}
            </span>
          </button>

          {examOpen && (
            <ul className="nav flex-column ps-4">
              <li className="nav-item">
                <NavLink
                  to="/admin/exam/templates"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Templates
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/admin/exam/papers"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Papers
                </NavLink>
              </li>
            </ul>
          )}
        </li>

        <li className="nav-item">
          <NavLink
            to="/admin/learner"
            className={linkClass}
            onClick={onLinkClick}
          >
            <GraduationCap size={16} /> Learner
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink
            to="/admin/report"
            className={linkClass}
            onClick={onLinkClick}
          >
            <BarChart3 size={16} /> Report
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink
            to="/admin/notice"
            className={linkClass}
            onClick={onLinkClick}
          >
            <Megaphone size={16} /> Notice
          </NavLink>
        </li>
      </ul>
    </aside>
  );
}
