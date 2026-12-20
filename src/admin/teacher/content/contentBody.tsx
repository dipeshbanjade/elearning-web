import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { checkValidation } from "../../superadmin/validation";
import { getErrorMessage } from "../../../helper/helper";
import teacherRoute, {
  type ChapterDetail,
  type ChapterContentItem,
} from "../teacherRoute";
import RightPanel from "../../../component/rightPanel";
import RichTextEditor from "../../../component/RichTextEditor";
import { useToast } from "../../../component/Toast";
import { useConfirm } from "../../../component/Confirm";

const emptyContentForm = { title: "", content: "", order: "" };

export default function ContentBody({
  chapterId,
  contents,
  onUpdate,
}: {
  chapterId: string;
  contents: ChapterContentItem[];
  onUpdate: (chapter: ChapterDetail) => void;
}) {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyContentForm);
  const [titleError, setTitleError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");

  const resetForm = () => {
    setForm(emptyContentForm);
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
        content: result.html || result.text,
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
    setForm(emptyContentForm);
    setTitleError("");
    setEditingId(null);
    setShowForm(true);
  };

  const handleEdit = (item: ChapterContentItem) => {
    setForm({
      title: item.title,
      content: item.content ?? "",
      order: item.order != null ? String(item.order) : "",
    });
    setTitleError("");
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const error = checkValidation("name", form.title);
    if (error) {
      setTitleError(error);
      return;
    }

    const payload = {
      title: form.title,
      content: form.content,
      order: form.order ? Number(form.order) : undefined,
    };

    try {
      setSaving(true);
      const res = editingId
        ? await teacherRoute.updateChapterContent(chapterId, editingId, payload)
        : await teacherRoute.addChapterContent(chapterId, payload);
      onUpdate(res.data);
      showToast(
        editingId
          ? "Content updated successfully."
          : "Content created successfully.",
      );
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not save content."), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ChapterContentItem) => {
    const ok = await confirm(`Delete "${item.title}"?`, { variant: "danger" });
    if (!ok) return;
    try {
      const res = await teacherRoute.deleteChapterContent(chapterId, item.id);
      onUpdate(res.data);
      showToast("Content deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not delete content."), "error");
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
          + Add Content
        </button>
      </div>

      <RightPanel
        isOpen={showForm}
        onClose={resetForm}
        title={editingId ? "Edit content" : "Add content"}
        width={760}
      >
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => {
                const value = e.target.value;
                setForm((prev) => ({ ...prev, title: value }));
                setTitleError(checkValidation("name", value));
              }}
              className="form-control"
            />
            {titleError && <div className="text-danger mt-1">{titleError}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Content</label>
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
              value={form.content}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, content: value }))
              }
              placeholder="Write the lesson content..."
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Order</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, order: e.target.value }))
              }
              className="form-control"
            />
          </div>

          <button
            type="submit"
            className="btn btn-success w-100 mt-3"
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
            <th>Order</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {contents.map((item, index) => (
            <tr key={item.id}>
              <td>{index + 1}</td>
              <td>{item.title}</td>
              <td>{item.order ?? "-"}</td>
              <td className="text-end">
                <button
                  type="button"
                  className="btn btn-warning btn-sm"
                  onClick={() => handleEdit(item)}
                >
                  Edit
                </button>{" "}
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(item)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {contents.length === 0 && <p className="text-muted">No content yet.</p>}
    </div>
  );
}
