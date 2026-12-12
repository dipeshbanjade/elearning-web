import { useEffect, useState } from "react";
import teacherRoute, { type TeacherAssignedGrade } from "../teacherRoute";
import Loading from "../../../helper/Loading";
import superAdminApi from "../../../api/superAdminApi";
import { getErrorMessage } from "../../../helper/helper";
import { useToast } from "../../../component/Toast";

interface Learner {
  _id: string;
  fullname: string;
  username: string;
  phoneNo?: string;
  subcatId?: { _id: string; name: string };
  grade?: { _id: string; name: string };
  subsubCatId?: { _id: string; name: string }[];
}

export default function TeacherLearner() {
  const { showToast } = useToast();
  const [grades, setGrades] = useState<TeacherAssignedGrade[]>([]);
  const [selectedGradeId, setSelectedGradeId] = useState("");
  const [learners, setLearners] = useState<Learner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    (async () => {
      try {
        setLoading(true);
        const [menuRes, learnerRes] = await Promise.all([
          teacherRoute.fetchTeacherMenu(),
          teacherRoute.fetchAssignedLearners(),
        ]);
        if (ignore) return;

        setGrades(menuRes.assignMenu.flatMap((category) => category.grades));
        setLearners(learnerRes?.data ?? []);
        setError("");
      } catch (requestError) {
        console.error(requestError);
        if (!ignore) setError("Could not load assigned learners.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  const handleGradeChange = async (gradeId: string) => {
    try {
      setSelectedGradeId(gradeId);
      setLoading(true);
      const res = await teacherRoute.fetchAssignedLearners(
        gradeId || undefined,
      );
      setLearners(res?.data ?? []);
      setError("");
    } catch (requestError) {
      console.error(requestError);
      setError("Could not filter learners by grade.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (learner: Learner) => {
    const fullname = window.prompt("Learner full name:", learner.fullname);
    if (!fullname || fullname === learner.fullname) return;
    try {
      await superAdminApi.updateUser(learner._id, { fullname });
      setLearners((current) =>
        current.map((item) =>
          item._id === learner._id ? { ...item, fullname } : item,
        ),
      );
      showToast("Learner updated successfully.");
    } catch (requestError) {
      console.error(requestError);
      const message = getErrorMessage(requestError, "Could not update learner.");
      setError(message);
      showToast(message, "error");
    }
  };

  return (
    <div>
      <h1 className="page-title">My Learners</h1>

      <div className="mb-3" style={{ maxWidth: 320 }}>
        <label htmlFor="teacher-grade" className="form-label">
          Filter by grade
        </label>
        <select
          id="teacher-grade"
          className="form-select"
          value={selectedGradeId}
          onChange={(event) => handleGradeChange(event.target.value)}
        >
          <option value="">All assigned grades</option>
          {grades.map((grade) => (
            <option key={grade.subCatId} value={grade.subCatId}>
              {grade.subCatName}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <Loading />
      ) : learners.length === 0 ? (
        <p className="text-muted">No learners are assigned to this teacher.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>SN</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Grade</th>
                <th>Subject</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {learners.map((learner, index) => (
                <tr key={learner._id}>
                  <td>{index + 1}</td>
                  <td>{learner.fullname}</td>
                  <td>{learner.username}</td>
                  <td>{learner.phoneNo ?? "-"}</td>
                  <td>
                    {learner.grade?.name ?? learner.subcatId?.name ?? "-"}
                  </td>
                  <td>
                    {learner.subsubCatId?.length
                      ? learner.subsubCatId.map((s) => s.name).join(", ")
                      : "-"}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-warning btn-sm"
                      onClick={() => handleEdit(learner)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
