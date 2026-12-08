import { useCallback, useEffect, useState } from "react";
import teacherRoute, { type TeacherAssignedGrade } from "./teacherRoute";
import superAdminApi from "../../api/superAdminApi";
import Loading from "../../helper/Loading";

interface Learner {
  _id: string;
  fullname: string;
  username: string;
  subcatId?: { _id: string; name: string };
  grade?: { _id: string; name: string };
  createdAt?: string;
  isApproved?: boolean;
}

interface Notice {
  id: string;
  title: string;
  description: string;
  authorName: string;
  authorRole: "sup" | "teacher";
  tag: "all" | "grade";
  gradeId?: string;
  grade?: { name: string } | null;
  createdAt: string;
}

interface GradeStat {
  subCatId: string;
  subCatName: string;
  studentCount: number;
}

export default function TeacherDashboard() {
  const [loading, setLoading] = useState(true);
  const [assignedGrades, setAssignedGrades] = useState<TeacherAssignedGrade[]>(
    [],
  );
  const [gradeStats, setGradeStats] = useState<GradeStat[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [recentLearners, setRecentLearners] = useState<Learner[]>([]);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [menuRes, learnerRes, noticeRes] = await Promise.all([
        teacherRoute.fetchTeacherMenu(),
        teacherRoute.fetchAssignedLearners(),
        superAdminApi.fetchNotices(),
      ]);

      const grades: TeacherAssignedGrade[] =
        menuRes?.assignMenu?.flatMap((category) => category.grades) ?? [];
      const learners: Learner[] = learnerRes?.data ?? [];
      const allNotices: Notice[] = noticeRes?.data ?? [];

      const countByGrade = new Map<string, number>();
      learners.forEach((learner) => {
        const gradeId = learner.subcatId?._id ?? learner.grade?._id;
        if (!gradeId) return;
        const key = String(gradeId);
        countByGrade.set(key, (countByGrade.get(key) ?? 0) + 1);
      });

      setAssignedGrades(grades);
      setGradeStats(
        grades.map((grade) => ({
          subCatId: grade.subCatId,
          subCatName: grade.subCatName,
          studentCount: countByGrade.get(String(grade.subCatId)) ?? 0,
        })),
      );
      setTotalStudents(learners.length);
      setRecentLearners(
        learners
          .filter((learner) => !learner.isApproved)
          .sort(
            (a, b) =>
              new Date(b.createdAt ?? 0).getTime() -
              new Date(a.createdAt ?? 0).getTime(),
          )
          .slice(0, 6),
      );

      const assignedGradeIds = new Set(grades.map((grade) => grade.subCatId));
      const relevantNotices = allNotices
        .filter(
          (notice) =>
            notice.tag === "all" ||
            (notice.gradeId && assignedGradeIds.has(notice.gradeId)),
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5);
      setNotices(relevantNotices);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchDashboardData();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchDashboardData]);

  if (loading) return <Loading />;

  return (
    <div className="sa-dashboard">
      <h1 className="page-title">Dashboard</h1>

      <div className="sa-summary-row">
        <div className="sa-summary-card">
          <span className="sa-summary-value">{assignedGrades.length}</span>
          <span className="sa-summary-label">Assigned Grades</span>
        </div>
        <div className="sa-summary-card">
          <span className="sa-summary-value">{totalStudents}</span>
          <span className="sa-summary-label">Students</span>
        </div>
      </div>

      <h2 className="sa-section-title">Students by Grade</h2>
      {gradeStats.length === 0 ? (
        <p className="text-muted">No grades assigned yet.</p>
      ) : (
        <div className="sa-grade-grid">
          {gradeStats.map((grade) => (
            <div key={grade.subCatId} className="sa-grade-card">
              <div className="sa-grade-count">{grade.studentCount}</div>
              <div className="sa-grade-name">{grade.subCatName}</div>
              <div className="sa-grade-unit">
                {grade.studentCount === 1 ? "Student" : "Students"}
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="sa-section-title">Recently Registered Learners</h2>
      {recentLearners.length === 0 ? (
        <p className="text-muted">No learners awaiting approval.</p>
      ) : (
        <div className="sa-notice-list">
          {recentLearners.map((learner) => (
            <div key={learner._id} className="sa-notice-item">
              <div className="sa-notice-header">
                <span className="sa-notice-title">{learner.fullname}</span>
                <span className="sa-notice-badge">
                  {learner.grade?.name ??
                    learner.subcatId?.name ??
                    "No grade"}
                </span>
              </div>
              <div className="sa-notice-meta">
                {learner.username}
                {learner.createdAt &&
                  ` · Registered ${new Date(learner.createdAt).toLocaleDateString()}`}
              </div>
              <div className="sa-approval-row">
                <span className="sa-pending-badge">
                  Pending superadmin approval
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="sa-section-title">Notices</h2>
      {notices.length === 0 ? (
        <p className="text-muted">No notices right now.</p>
      ) : (
        <div className="sa-notice-list">
          {notices.map((notice) => (
            <div key={notice.id} className="sa-notice-item">
              <div className="sa-notice-header">
                <span className="sa-notice-title">{notice.title}</span>
                <span className="sa-notice-badge">
                  {notice.authorRole === "sup" ? "Admin" : "Teacher"}
                </span>
              </div>
              <p className="sa-notice-desc">{notice.description}</p>
              <div className="sa-notice-meta">
                {notice.tag === "all"
                  ? "All learners"
                  : (notice.grade?.name ?? "-")}{" "}
                · {new Date(notice.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
