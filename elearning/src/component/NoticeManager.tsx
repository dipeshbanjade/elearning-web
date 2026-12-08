import { useCallback, useEffect, useState } from "react";
import superAdminApi, { type NoticePayload } from "../api/superAdminApi";
import superAdminRoute from "../admin/superadmin/superAdminRoute";
import { getStoredUser } from "../helper/helper";
import Loading from "../helper/Loading";
import { useToast } from "./Toast";
import { useConfirm } from "./Confirm";
import RightPanel from "./rightPanel";
import { useCategoryScopeOptional } from "./CategoryScope";
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
} from "@mui/x-data-grid";

interface Grade {
  id: number;
  name: string;
}
interface Notice extends Omit<NoticePayload, "gradeId"> {
  id: string;
  authorName: string;
  authorRole: "sup" | "teacher";
  gradeId?: string;
  grade?: { name: string } | null;
  startDate?: string;
  endDate?: string;
  createdAt: string;
}
const emptyForm: NoticePayload = {
  title: "",
  description: "",
  image: "",
  video: "",
  tag: "grade",
  gradeId: "",
  startDate: "",
  endDate: "",
};

export default function NoticeManager() {
  const role = getStoredUser()?.userRole;
  const { showToast } = useToast();
  const confirm = useConfirm();
  const categoryFilter = useCategoryScopeOptional()?.categoryId ?? "";
  const [notices, setNotices] = useState<Notice[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [form, setForm] = useState<NoticePayload>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [noticeSearch, setNoticeSearch] = useState("");
  const [selectedGradeId, setSelectedGradeId] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [noticeResponse, gradeResponse] = await Promise.all([
        superAdminApi.fetchNotices(),
        superAdminRoute.getAllSubCategories(
          1,
          1000,
          undefined,
          categoryFilter || undefined,
        ),
      ]);
      setNotices(noticeResponse?.data ?? []);
      setGrades(gradeResponse?.data ?? []);
    } catch (error) {
      console.error(error);
      showToast("Could not load notices.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast, categoryFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setSelectedGradeId("");
  }, [categoryFilter]);

  const setField = (field: keyof NoticePayload, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));
  const reset = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(false);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !form.title.trim() ||
      !form.description.trim() ||
      (form.tag === "grade" && !form.gradeId)
    ) {
      showToast("Complete the title, description, and target grade.", "error");
      return;
    }
    try {
      setSaving(true);
      if (editingId) await superAdminApi.updateNotice(editingId, form);
      else await superAdminApi.createNotice(form);
      showToast(editingId ? "Notice updated." : "Notice published.");
      reset();
      await load();
    } catch (error) {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      showToast(message ?? "Could not save notice.", "error");
    } finally {
      setSaving(false);
    }
  };

  const edit = (notice: Notice) => {
    setEditingId(notice.id);
    setFormOpen(true);
    setForm({
      title: notice.title,
      description: notice.description,
      image: notice.image ?? "",
      video: notice.video ?? "",
      tag: notice.tag,
      gradeId: notice.gradeId ?? "",
      startDate: notice.startDate?.slice(0, 10) ?? "",
      endDate: notice.endDate?.slice(0, 10) ?? "",
    });
  };
  const remove = async (id: string) => {
    const ok = await confirm("Delete this notice?", { variant: "danger" });
    if (!ok) return;
    try {
      await superAdminApi.deleteNotice(id);
      await load();
      showToast("Notice deleted.");
    } catch {
      showToast("Could not delete notice.", "error");
    }
  };

  const filteredNotices = notices.filter((notice) => {
    const search = noticeSearch.trim().toLowerCase();
    const matchesSearch =
      !search ||
      notice.title.toLowerCase().includes(search) ||
      notice.description.toLowerCase().includes(search);
    const matchesGrade =
      !selectedGradeId ||
      notice.tag === "all" ||
      notice.gradeId === selectedGradeId;
    // "All learners" notices aren't tied to a grade, so they stay visible
    // regardless of the selected category; grade-tagged ones only show
    // when their grade belongs to the currently scoped category.
    const matchesCategory =
      !categoryFilter ||
      notice.tag === "all" ||
      grades.some((grade) => String(grade.id) === notice.gradeId);
    return matchesSearch && matchesGrade && matchesCategory;
  });

  const noticeRows = filteredNotices.map((notice) => ({
    id: notice.id,
    title: notice.title,
    description: notice.description,
    grade:
      notice.tag === "all" ? "All learners" : (notice.grade?.name ?? "-"),
    postedBy: `${notice.authorName} (${notice.authorRole === "sup" ? "Admin" : "Teacher"})`,
    date: new Date(notice.createdAt).toLocaleDateString(),
    period: `${notice.startDate?.slice(0, 10) ?? "Now"} - ${notice.endDate?.slice(0, 10) ?? "No expiry"}`,
    media: notice.image || notice.video ? "Attached" : "-",
  }));

  const noticeColumns: GridColDef[] = [
    { field: "title", headerName: "Title", minWidth: 180, flex: 1 },
    {
      field: "description",
      headerName: "Description",
      minWidth: 260,
      flex: 1.5,
    },
    { field: "grade", headerName: "Grade", minWidth: 150, flex: 0.8 },
    { field: "postedBy", headerName: "Posted by", minWidth: 180, flex: 1 },
    { field: "date", headerName: "Posted", width: 120 },
    { field: "period", headerName: "Visible period", minWidth: 190, flex: 1 },
    { field: "media", headerName: "Media", width: 100 },
    {
      field: "actions",
      headerName: "Actions",
      width: 170,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => {
        const notice = notices.find((item) => item.id === params.row.id);
        return notice ? (
          <>
            <button
              className="btn btn-sm btn-outline-primary me-2"
              onClick={() => edit(notice)}
            >
              Edit
            </button>
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={() => void remove(notice.id)}
            >
              Delete
            </button>
          </>
        ) : null;
      },
    },
  ];

  return (
    <div className="container-fluid py-2">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title mb-1">Notice board</h1>
          <p className="text-muted mb-0">Grade-specific learner updates</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            reset();
            setFormOpen(true);
          }}
        >
          + Create notice
        </button>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-7">
          <input
            className="form-control"
            placeholder="Search notices..."
            value={noticeSearch}
            onChange={(event) => setNoticeSearch(event.target.value)}
          />
        </div>
        <div className="col-md-5">
          <select
            className="form-select"
            aria-label="Filter notices by grade subcategory"
            value={selectedGradeId}
            onChange={(event) => setSelectedGradeId(event.target.value)}
          >
            <option value="">All grades (subcategories)</option>
            {grades.map((grade) => (
              <option key={grade.id} value={grade.id}>
                {grade.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card border-0 shadow-sm p-2">
        {loading ? (
          <Loading />
        ) : (
          <DataGrid
            rows={noticeRows}
            columns={noticeColumns}
            autoHeight={false}
            sx={{ height: 560, border: 0 }}
            hideFooter
            showToolbar
          />
        )}
        {!loading && filteredNotices.length === 0 && (
          <div className="text-center text-muted py-4">
            No notices match the selected filters.
          </div>
        )}
      </div>

      <RightPanel
        isOpen={formOpen}
        onClose={reset}
        title={editingId ? "Edit notice" : "Create notice"}
      >
        <form onSubmit={submit}>
          <label className="form-label">Title</label>
          <input
            className="form-control mb-3"
            value={form.title}
            onChange={(e) => setField("title", e.target.value)}
            maxLength={150}
            required
          />
          <label className="form-label">Description</label>
          <textarea
            className="form-control mb-3"
            rows={6}
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
            required
          />
          {role === "sup" && (
            <>
              <label className="form-label">Audience</label>
              <select
                className="form-select mb-3"
                value={form.tag}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    tag: e.target.value as "all" | "grade",
                    gradeId: e.target.value === "all" ? "" : current.gradeId,
                  }))
                }
              >
                <option value="grade">Specific grade</option>
                <option value="all">All learners</option>
              </select>
            </>
          )}
          {form.tag === "grade" && (
            <>
              <label className="form-label">Grade (subcategory)</label>
              <select
                className="form-select mb-3"
                value={form.gradeId}
                onChange={(e) => setField("gradeId", e.target.value)}
                required
              >
                <option value="">Select grade</option>
                {grades.map((grade) => (
                  <option key={grade.id} value={grade.id}>
                    {grade.name}
                  </option>
                ))}
              </select>
            </>
          )}
          <div className="row g-2 mb-3">
            <div className="col-6">
              <label className="form-label">From</label>
              <input
                type="date"
                className="form-control"
                value={form.startDate}
                onChange={(e) => setField("startDate", e.target.value)}
              />
            </div>
            <div className="col-6">
              <label className="form-label">To</label>
              <input
                type="date"
                className="form-control"
                value={form.endDate}
                min={form.startDate}
                onChange={(e) => setField("endDate", e.target.value)}
              />
            </div>
          </div>
          <label className="form-label">
            Image URL <span className="text-muted">(optional)</span>
          </label>
          <input
            type="url"
            className="form-control mb-3"
            value={form.image}
            onChange={(e) => setField("image", e.target.value)}
          />
          <label className="form-label">
            Video URL <span className="text-muted">(optional)</span>
          </label>
          <input
            type="url"
            className="form-control mb-4"
            value={form.video}
            onChange={(e) => setField("video", e.target.value)}
          />
          <div className="d-flex gap-2">
            <button className="btn btn-primary" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update notice"
                  : "Publish notice"}
            </button>
            <button
              type="button"
              className="btn btn-light"
              onClick={reset}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      </RightPanel>
    </div>
  );
}
