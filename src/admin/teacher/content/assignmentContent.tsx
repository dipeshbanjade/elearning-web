import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { checkValidation } from "../../superadmin/validation";
import { getErrorMessage } from "../../../helper/helper";
import teacherRoute, {
  type ChapterDetail,
  type ChapterAssignment,
} from "../teacherRoute";
import RightPanel from "../../../component/rightPanel";
import RichTextEditor from "../../../component/RichTextEditor";
import { useToast } from "../../../component/Toast";
import { useConfirm } from "../../../component/Confirm";

const emptyAssignmentForm = { title: "", hint: "", deadline: "" };

export default function AssignmentContent({
  chapterId,
  assignments,
  onUpdate,
}: {
  chapterId: string;
  assignments: ChapterAssignment[];
  onUpdate: (chapter: ChapterDetail) => void;
}) {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyAssignmentForm);
  const [titleError, setTitleError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");

  const resetForm = () => {
    setForm(emptyAssignmentForm);
    setTitleError("");
    setEditingId(null);
    setShowForm(false);
    setExtractError("");
  };

  const handleExtract = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setExtracting(true);
      setExtractError("");
      const result = await teacherRoute.extractText(file);
      setForm((previous) => ({
        ...previous,
        hint: result.html || result.text,
      }));
    } catch (error) {
      console.error(error);
      setExtractError("Could not extract readable text from this file.");
      showToast("Could not extract readable text from this file.", "error");
    } finally {
      setExtracting(false);
    }
  };

  const openAddForm = () => {
    setForm(emptyAssignmentForm);
    setTitleError("");
    setEditingId(null);
    setShowForm(true);
  };

  const handleEdit = (assignment: ChapterAssignment) => {
    setForm({
      title: assignment.title ?? "",
      hint: assignment.hint ?? "",
      deadline: assignment.deadline?.slice(0, 10) ?? "",
    });
    setTitleError("");
    setEditingId(assignment.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const error = checkValidation("name", form.title);
    if (error) {
      setTitleError(error);
      return;
    }

    try {
      setSaving(true);
      const res = editingId
        ? await teacherRoute.updateChapterAssignment(chapterId, editingId, form)
        : await teacherRoute.addChapterAssignment(chapterId, form);
      onUpdate(res.data);
      showToast(
        editingId
          ? "Assignment updated successfully."
          : "Assignment created successfully.",
      );
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not save assignment."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (assignment: ChapterAssignment) => {
    const ok = await confirm(
      `Delete "${assignment.title || "this assignment"}"?`,
      { variant: "danger" },
    );
    if (!ok) return;
    try {
      const res = await teacherRoute.deleteChapterAssignment(
        chapterId,
        assignment.id,
      );
      onUpdate(res.data);
      showToast("Assignment deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not delete assignment."),
        "error",
      );
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-end mb-3">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={openAddForm}
        >
          + Add Assignment
        </button>
      </div>

      <RightPanel
        isOpen={showForm}
        onClose={resetForm}
        title={editingId ? "Edit assignment" : "Add assignment"}
      >
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, title: e.target.value }));
                setTitleError(checkValidation("name", e.target.value));
              }}
              className="form-control"
            />
            {titleError && <div className="text-danger mt-1">{titleError}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Hint</label>
            <input
              type="file"
              className="form-control mb-2"
              accept="image/*,.pdf,.docx"
              onChange={handleExtract}
              disabled={extracting}
            />
            {extracting && <div className="form-text">Reading file...</div>}
            {extractError && (
              <div className="text-danger mt-1">{extractError}</div>
            )}
            <RichTextEditor
              value={form.hint}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, hint: value }))
              }
              placeholder="Write a hint — use the ƒ button to insert a LaTeX formula..."
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Deadline</label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, deadline: e.target.value }))
              }
              className="form-control"
            />
          </div>

          <button
            type="submit"
            className="btn btn-success w-100"
            disabled={saving}
          >
            {saving ? "Saving..." : editingId ? "Update" : "Save"}
          </button>
        </form>
      </RightPanel>

      <table className="table">
        <thead>
          <tr>
            <th>SN</th>
            <th>Title</th>
            <th>Hint</th>
            <th>Deadline</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {assignments.map((assignment, index) => (
            <tr key={assignment.id}>
              <td>{index + 1}</td>
              <td>{assignment.title}</td>
              <td
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: assignment.hint ?? "" }}
              />
              <td>{assignment.deadline?.slice(0, 10)}</td>
              <td className="text-end">
                <button
                  type="button"
                  className="btn btn-warning btn-sm"
                  onClick={() => handleEdit(assignment)}
                >
                  Edit
                </button>{" "}
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(assignment)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {assignments.length === 0 && (
        <p className="text-muted">No assignments yet.</p>
      )}
    </div>
  );
}
