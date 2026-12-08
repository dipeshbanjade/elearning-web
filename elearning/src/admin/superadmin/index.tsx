import { useCallback, useEffect, useState } from "react";
import superAdminRoute from "./superAdminRoute";
import superAdminApi from "../../api/superAdminApi";
import Loading from "../../helper/Loading";
import type { UserRecord } from "../../propsInterface/Interface";
import { useToast } from "../../component/Toast";
import { getErrorMessage } from "../../helper/helper";
import { useCategoryScope } from "../../component/CategoryScope";

interface SubCategory {
  id: number;
  name: string;
  categoryId: number;
}

interface GradeStat {
  id: number;
  name: string;
  studentCount: number;
}

interface AssignedSubject {
  subsubCatId: number;
  subsubcatName: string;
}

interface AssignedGrade {
  subCatId: number;
  subCatName: string;
  subjects: AssignedSubject[];
}

interface AssignedCategory {
  categoryId: number;
  categoryName: string;
  grades: AssignedGrade[];
}

interface TeacherAssignDoc {
  userId: number;
  categories: AssignedCategory[];
}

export default function SuperAdminDashboard() {
  const { showToast } = useToast();
  const { categoryId: categoryFilter } = useCategoryScope();
  const [loading, setLoading] = useState(true);
  const [gradeStats, setGradeStats] = useState<GradeStat[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [teachers, setTeachers] = useState<UserRecord[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignDoc[]>([]);
  const [recentLearners, setRecentLearners] = useState<UserRecord[]>([]);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [subCatRes, learnerRes, teacherRes, assignRes] =
        await Promise.all([
          superAdminRoute.getAllSubCategories(
            1,
            1000,
            undefined,
            categoryFilter || undefined,
          ),
          superAdminApi.fetchUsersByRole("user", {
            havePagination: false,
            catId: categoryFilter || undefined,
          }),
          superAdminApi.fetchUsersByRole("teacher", {
            havePagination: false,
            catId: categoryFilter || undefined,
          }),
          superAdminApi.fetchAllTeacherAssign(),
        ]);

      const grades: SubCategory[] = subCatRes?.data ?? [];
      const learners: UserRecord[] = learnerRes?.data ?? [];
      const teacherList: UserRecord[] = teacherRes?.data ?? [];
      const assignmentList: TeacherAssignDoc[] = assignRes?.data ?? [];

      const countByGrade = new Map<string, number>();
      learners.forEach((learner) => {
        const gradeId = learner.SubCategory?.[0]?._id ?? learner.grade?._id;
        if (!gradeId) return;
        const key = String(gradeId);
        countByGrade.set(key, (countByGrade.get(key) ?? 0) + 1);
      });

      setGradeStats(
        grades.map((grade) => ({
          id: grade.id,
          name: grade.name,
          studentCount: countByGrade.get(String(grade.id)) ?? 0,
        })),
      );
      setTotalStudents(learners.length);
      setTeachers(teacherList);
      setAssignments(assignmentList);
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
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchDashboardData();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchDashboardData]);

  const handleApprove = async (learnerId: string) => {
    try {
      setApprovingId(learnerId);
      const res = await superAdminApi.approveUser(learnerId);
      if (res?.success === false) {
        showToast(res?.message ?? "Could not approve learner.", "error");
        return;
      }
      // Approved learners no longer belong in this "pending" list.
      setRecentLearners((prev) =>
        prev.filter((learner) => learner._id !== learnerId),
      );
      showToast("Learner approved successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not approve learner."), "error");
    } finally {
      setApprovingId(null);
    }
  };

  const getTeacherGrades = (userId: string): AssignedGrade[] => {
    const doc = assignments.find(
      (assignment) => String(assignment.userId) === String(userId),
    );
    return doc ? doc.categories.flatMap((category) => category.grades) : [];
  };

  if (loading) return <Loading />;

  return (
    <div className="sa-dashboard">
      <h1 className="page-title">Dashboard</h1>

      <div className="sa-summary-row">
        <div className="sa-summary-card">
          <span className="sa-summary-value">{gradeStats.length}</span>
          <span className="sa-summary-label">Grades</span>
        </div>
        <div className="sa-summary-card">
          <span className="sa-summary-value">{totalStudents}</span>
          <span className="sa-summary-label">Students</span>
        </div>
        <div className="sa-summary-card">
          <span className="sa-summary-value">{teachers.length}</span>
          <span className="sa-summary-label">Teachers</span>
        </div>
      </div>

      <h2 className="sa-section-title">Students by Grade</h2>
      {gradeStats.length === 0 ? (
        <p className="text-muted">No grades found.</p>
      ) : (
        <div className="sa-grade-grid">
          {gradeStats.map((grade) => (
            <div key={grade.id} className="sa-grade-card">
              <div className="sa-grade-count">{grade.studentCount}</div>
              <div className="sa-grade-name">{grade.name}</div>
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
                  {learner.SubCategory?.[0]?.name ??
                    learner.grade?.name ??
                    "No grade"}
                </span>
              </div>
              <div className="sa-notice-meta">
                {learner.username}
                {learner.createdAt &&
                  ` · Registered ${new Date(learner.createdAt).toLocaleDateString()}`}
              </div>
              <div className="sa-approval-row">
                <span className="sa-pending-badge">Pending approval</span>
                <button
                  type="button"
                  className="btn btn-sm btn-success"
                  onClick={() => handleApprove(learner._id)}
                  disabled={approvingId === learner._id}
                >
                  {approvingId === learner._id ? "Approving…" : "Approve"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="sa-section-title">Teachers &amp; Subjects</h2>
      {teachers.length === 0 ? (
        <p className="text-muted">No teachers found.</p>
      ) : (
        <div className="sa-teacher-grid">
          {teachers.map((teacher) => {
            const grades = getTeacherGrades(teacher._id);
            return (
              <div key={teacher._id} className="sa-teacher-card">
                <div className="sa-teacher-header">
                  <div className="sa-teacher-avatar">
                    {teacher.fullname?.charAt(0).toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <div className="sa-teacher-name">{teacher.fullname}</div>
                    <div className="sa-teacher-username">
                      {teacher.username}
                    </div>
                  </div>
                </div>

                {grades.length === 0 ? (
                  <span className="text-muted sa-teacher-empty">
                    No subjects assigned
                  </span>
                ) : (
                  <div className="sa-teacher-grades">
                    {grades.map((grade) => (
                      <div key={grade.subCatId} className="sa-teacher-grade">
                        <span className="sa-grade-pill">
                          {grade.subCatName}
                        </span>
                        <div className="sa-subject-pills">
                          {grade.subjects.map((subject) => (
                            <span
                              key={subject.subsubCatId}
                              className="sa-subject-pill"
                            >
                              {subject.subsubcatName}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
