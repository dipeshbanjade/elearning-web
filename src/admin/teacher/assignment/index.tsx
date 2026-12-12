import { useCallback, useEffect, useState } from "react";
import teacherRoute, { type TeacherAssignedCategory } from "../teacherRoute";
import Loading from "../../../helper/Loading";

export default function Assignment() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<TeacherAssignedCategory[]>([]);
  const [error, setError] = useState("");

  const fetchAssignment = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await teacherRoute.fetchTeacherMenu();
      setCategories(res?.assignMenu ?? []);
    } catch (err) {
      console.error(err);
      setError("Could not load your assigned classes and subjects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchAssignment();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchAssignment]);

  const grades = categories.flatMap((category) => category.grades);

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="page-title mb-1">My Assignment</h1>
      <p className="text-muted mb-3">
        The classes and subjects a superadmin has assigned you to teach.
      </p>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {!error && grades.length === 0 ? (
        <p className="text-muted">
          You haven't been assigned to any class or subject yet. Contact your
          superadmin.
        </p>
      ) : (
        <div className="sa-teacher-grades">
          {grades.map((grade) => (
            <div key={grade.subCatId} className="sa-teacher-grade">
              <span className="sa-grade-pill">{grade.subCatName}</span>
              <div className="sa-subject-pills">
                {grade.subjects.map((subject) => (
                  <span key={subject.subsubCatId} className="sa-subject-pill">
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
}
