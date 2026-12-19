import { useState, useEffect, useCallback } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  ClipboardList,
  FileCheck2,
  Folder,
  GraduationCap,
  Home,
  Megaphone,
  Minus,
  Plus,
  Video,
} from "lucide-react";
import superAdminRoute from "../admin/superadmin/superAdminRoute";

interface Props {
  open: boolean;
  collapsed?: boolean;
  onLinkClick: () => void;
}

interface AssignedSubject {
  subsubCatId: string;
  subsubcatName: string;
}

interface AssignedGrade {
  subCatId: string;
  subCatName: string;
  subjects: AssignedSubject[];
}

interface AssignedCategory {
  categoryId: string;
  categoryName: string;
  grades: AssignedGrade[];
}

export default function TeacherSidebar({ open, collapsed, onLinkClick }: Props) {
  const location = useLocation();
  const [subCategoriesOpen, setSubCategoriesOpen] = useState(
    location.pathname.startsWith("/teacher/content"),
  );
  const [openSubCatId, setOpenSubCatId] = useState("");
  const [examOpen, setExamOpen] = useState(
    location.pathname.startsWith("/teacher/exam"),
  );

  const [assignMenu, setAssignMenu] = useState<AssignedCategory[]>([]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link admin-nav-link ${isActive ? "active" : ""}`;

  const fetchTeacherMenu = useCallback(async () => {
    try {
      const res = await superAdminRoute.getTeacherMenu();
      setAssignMenu(res?.assignMenu ?? []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchTeacherMenu();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchTeacherMenu]);

  const toggleSubCat = (id: string) => {
    setOpenSubCatId((current) => (current === id ? "" : id));
  };

  const grades = assignMenu.flatMap((category) => category.grades);

  return (
    <aside
      className={`bg-white border-end admin-sidebar ${open ? "open" : ""} ${collapsed ? "collapsed" : ""}`}
    >
      <ul className="nav flex-column p-3">
        <li className="nav-item">
          <NavLink
            to="/teacher"
            end
            className={linkClass}
            onClick={onLinkClick}
          >
            <Home size={16} /> Dashboard
          </NavLink>
        </li>

        <li className="nav-item">
          <button
            type="button"
            className="btn admin-nav-link d-flex align-items-center text-start w-100"
            onClick={() => setSubCategoriesOpen((o) => !o)}
          >
            <Folder size={16} /> My Subjects
            <span className="ms-auto">
              {subCategoriesOpen ? <Minus size={14} /> : <Plus size={14} />}
            </span>
          </button>

          {subCategoriesOpen && (
            <ul className="nav flex-column ps-3">
              {grades.map((grade) => {
                const isOpen = openSubCatId === grade.subCatId;

                return (
                  <li className="nav-item" key={grade.subCatId}>
                    <button
                      type="button"
                      className="btn admin-nav-link d-flex align-items-center text-start w-100"
                      onClick={() => toggleSubCat(grade.subCatId)}
                    >
                      {grade.subCatName}
                      <span className="ms-auto">{isOpen ? "−" : "+"}</span>
                    </button>

                    {isOpen && (
                      <ul className="nav flex-column ps-3">
                        {grade.subjects.map((subject) => (
                          <li className="nav-item" key={subject.subsubCatId}>
                            <NavLink
                              to={`/teacher/content/${subject.subsubCatId}`}
                              className={linkClass}
                              onClick={onLinkClick}
                            >
                              {subject.subsubcatName}
                            </NavLink>
                          </li>
                        ))}
                        {grade.subjects.length === 0 && (
                          <li className="nav-item">
                            <span className="text-muted small ps-2">
                              No subjects assigned yet
                            </span>
                          </li>
                        )}
                      </ul>
                    )}
                  </li>
                );
              })}

              {grades.length === 0 && (
                <li className="nav-item">
                  <span className="text-muted small ps-2">
                    No grades assigned yet
                  </span>
                </li>
              )}
            </ul>
          )}
        </li>

        <li className="nav-item">
          <NavLink
            to="/teacher/learner"
            className={linkClass}
            onClick={onLinkClick}
          >
            <GraduationCap size={16} /> Learner
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink
            to="/teacher/notice"
            className={linkClass}
            onClick={onLinkClick}
          >
            <Megaphone size={16} /> Notice
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink
            to="/teacher/assignment"
            className={linkClass}
            onClick={onLinkClick}
          >
            <ClipboardList size={16} /> Assignment
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink
            to="/teacher/live-class"
            className={linkClass}
            onClick={onLinkClick}
          >
            <Video size={16} /> Live Class
          </NavLink>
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
                  to="/teacher/exam/templates"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  Templates
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/teacher/exam/papers"
                  className={linkClass}
                  onClick={onLinkClick}
                >
                  My Papers
                </NavLink>
              </li>
            </ul>
          )}
        </li>
      </ul>
    </aside>
  );
}
