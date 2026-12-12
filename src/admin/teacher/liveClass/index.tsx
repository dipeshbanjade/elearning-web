import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import teacherRoute, {
  type LiveClass,
  type TeacherAssignedCategory,
} from "../teacherRoute";
import Loading from "../../../helper/Loading";
import { useToast } from "../../../component/Toast";
import { getErrorMessage } from "../../../helper/helper";

const emptyForm = {
  title: "",
  description: "",
  categoryId: "",
  subCategoryId: "",
  subSubCategoryId: "",
  startTime: "",
  endTime: "",
};

const statusLabel: Record<LiveClass["status"], string> = {
  upcoming: "Upcoming",
  live: "Live now",
  ended: "Ended",
  cancelled: "Cancelled",
};

export default function TeacherLiveClass() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<TeacherAssignedCategory[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [menuRes, classesRes] = await Promise.all([
        teacherRoute.fetchTeacherMenu(),
        teacherRoute.listMyLiveClasses(),
      ]);
      setCategories(menuRes?.assignMenu ?? []);
      setLiveClasses(classesRes?.data ?? []);
    } catch (error) {
      console.error(error);
      showToast("Could not load live classes.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await load();
    })();
    return () => {
      ignore = true;
    };
  }, [load]);

  // Google Meet is enabled per subject now, not per category — keep only
  // the grades/subjects that actually have it on, drop categories/grades
  // left with nothing enabled.
  const meetCategories = categories
    .map((category) => ({
      ...category,
      grades: category.grades
        .map((grade) => ({
          ...grade,
          subjects: grade.subjects.filter((subject) => subject.googleMeetEnabled),
        }))
        .filter((grade) => grade.subjects.length > 0),
    }))
    .filter((category) => category.grades.length > 0);
  // categoryId/subCatId come back from the API as numbers, but a <select>'s
  // value (and so form.categoryId etc.) is always a string — compare as
  // strings on both sides or these lookups never match.
  const selectedCategory = meetCategories.find(
    (c) => String(c.categoryId) === form.categoryId,
  );
  const grades = selectedCategory?.grades ?? [];
  const selectedGrade = grades.find(
    (g) => String(g.subCatId) === form.subCategoryId,
  );
  const subjects = selectedGrade?.subjects ?? [];

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => {
      if (name === "categoryId") {
        return { ...prev, categoryId: value, subCategoryId: "", subSubCategoryId: "" };
      }
      if (name === "subCategoryId") {
        return { ...prev, subCategoryId: value, subSubCategoryId: "" };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !form.title.trim() ||
      !form.categoryId ||
      !form.subCategoryId ||
      !form.subSubCategoryId ||
      !form.startTime ||
      !form.endTime
    ) {
      showToast("Please fill in all fields.", "error");
      return;
    }

    const start = new Date(form.startTime);
    const end = new Date(form.endTime);
    if (end <= start) {
      showToast("End time must be after start time.", "error");
      return;
    }

    try {
      setSubmitting(true);
      await teacherRoute.createLiveClass({
        title: form.title,
        description: form.description || undefined,
        categoryId: form.categoryId,
        subCategoryId: form.subCategoryId,
        subSubCategoryId: form.subSubCategoryId,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      showToast("Live class scheduled successfully.");
      setForm(emptyForm);
      await load();
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not schedule the live class."),
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      setCancellingId(id);
      await teacherRoute.cancelLiveClass(id);
      showToast("Live class cancelled.");
      await load();
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not cancel the live class."), "error");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="page-title mb-1">Live Class</h1>
      <p className="text-muted mb-3">
        Schedule a Google Meet live class for a subject you teach.
      </p>

      {meetCategories.length === 0 ? (
        <p className="text-muted">
          Google Meet is not enabled for any of your assigned subjects — ask
          your superadmin to enable it.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label">Title</label>
            <input
              type="text"
              name="title"
              className="form-control"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Description (optional)</label>
            <input
              type="text"
              name="description"
              className="form-control"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Category</label>
            <select
              name="categoryId"
              className="form-select"
              value={form.categoryId}
              onChange={handleChange}
            >
              <option value="">Select category</option>
              {meetCategories.map((c) => (
                <option key={c.categoryId} value={c.categoryId}>
                  {c.categoryName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">Grade</label>
            <select
              name="subCategoryId"
              className="form-select"
              value={form.subCategoryId}
              onChange={handleChange}
              disabled={!form.categoryId}
            >
              <option value="">Select grade</option>
              {grades.map((g) => (
                <option key={g.subCatId} value={g.subCatId}>
                  {g.subCatName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">Subject</label>
            <select
              name="subSubCategoryId"
              className="form-select"
              value={form.subSubCategoryId}
              onChange={handleChange}
              disabled={!form.subCategoryId}
            >
              <option value="">Select subject</option>
              {subjects.map((s) => (
                <option key={s.subsubCatId} value={s.subsubCatId}>
                  {s.subsubcatName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label">Start time</label>
            <input
              type="datetime-local"
              name="startTime"
              className="form-control"
              value={form.startTime}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">End time</label>
            <input
              type="datetime-local"
              name="endTime"
              className="form-control"
              value={form.endTime}
              onChange={handleChange}
            />
          </div>

          <div className="col-12">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Scheduling…" : "Schedule class"}
            </button>
          </div>
        </form>
      )}

      <h2 className="sa-section-title">My Live Classes</h2>
      {liveClasses.length === 0 ? (
        <p className="text-muted">No live classes scheduled yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Start</th>
                <th>Status</th>
                <th>Meet link</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liveClasses.map((lc) => (
                <tr key={lc.id}>
                  <td>{lc.title}</td>
                  <td>{lc.subSubCategory?.name ?? "-"}</td>
                  <td>{new Date(lc.startTime).toLocaleString()}</td>
                  <td>
                    <span className={`live-class-status-pill ${lc.status}`}>
                      {statusLabel[lc.status]}
                    </span>
                  </td>
                  <td>
                    <a href={lc.meetLink} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  </td>
                  <td>
                    {(lc.status === "upcoming" || lc.status === "live") && (
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleCancel(lc.id)}
                        disabled={cancellingId === lc.id}
                      >
                        {cancellingId === lc.id ? "Cancelling…" : "Cancel"}
                      </button>
                    )}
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
