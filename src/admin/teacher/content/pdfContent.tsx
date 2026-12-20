import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { getErrorMessage } from "../../../helper/helper";
import teacherRoute, {
  type ChapterDetail,
  type ChapterPdf,
} from "../teacherRoute";
import RightPanel from "../../../component/rightPanel";
import { useToast } from "../../../component/Toast";
import { useConfirm } from "../../../component/Confirm";

const emptyPdfForm = { title: "", url: "" };

export default function PdfContent({
  chapterId,
  pdfs,
  onUpdate,
}: {
  chapterId: string;
  pdfs: ChapterPdf[];
  onUpdate: (chapter: ChapterDetail) => void;
}) {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyPdfForm);
  const [urlError, setUrlError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setForm(emptyPdfForm);
    setUrlError("");
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setForm(emptyPdfForm);
    setUrlError("");
    setEditingId(null);
    setShowForm(true);
  };

  const handleEdit = (pdf: ChapterPdf) => {
    setForm({ title: pdf.title ?? "", url: pdf.fileUrl ?? "" });
    setUrlError("");
    setEditingId(pdf.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.url.trim()) {
      setUrlError("PDF URL is required");
      return;
    }

    try {
      setSaving(true);
      const res = editingId
        ? await teacherRoute.updateChapterPdf(chapterId, editingId, form)
        : await teacherRoute.addChapterPdf(chapterId, form);
      onUpdate(res.data);
      showToast(
        editingId ? "PDF updated successfully." : "PDF added successfully.",
      );
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not save PDF."), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !form.title.trim()) {
      setUrlError("Enter a title before uploading a file");
      return;
    }
    try {
      setUploading(true);
      setUrlError("");
      const res = await teacherRoute.uploadChapterPdf(
        chapterId,
        form.title,
        file,
      );
      onUpdate(res.data);
      showToast("File uploaded successfully.");
      resetForm();
    } catch (error) {
      console.error(error);
      const message = getErrorMessage(error, "Could not upload the book file");
      setUrlError(message);
      showToast(message, "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (pdf: ChapterPdf) => {
    const ok = await confirm(`Delete "${pdf.title || "this file"}"?`, {
      variant: "danger",
    });
    if (!ok) return;
    try {
      const res = await teacherRoute.deleteChapterPdf(chapterId, pdf.id);
      onUpdate(res.data);
      showToast("PDF deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not delete PDF."), "error");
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
          + Add PDF
        </button>
      </div>

      <RightPanel
        isOpen={showForm}
        onClose={resetForm}
        title={editingId ? "Edit PDF / book" : "Add PDF / book"}
      >
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Upload PDF / book file</label>
            <input
              type="file"
              className="form-control mb-2"
              accept=".pdf,image/png,image/jpeg,image/webp"
              onChange={handleFileUpload}
              disabled={uploading || !form.title.trim()}
            />
            <div className="form-text">
              Files are stored in the selected grade folder.
            </div>
            {uploading && <div className="form-text">Uploading...</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">PDF URL</label>
            <input
              type="text"
              value={form.url}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, url: e.target.value }));
                setUrlError("");
              }}
              className="form-control"
            />
            {urlError && <div className="text-danger mt-1">{urlError}</div>}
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
            <th>Link</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {pdfs.map((pdf, index) => (
            <tr key={pdf.id}>
              <td>{index + 1}</td>
              <td>{pdf.title}</td>
              <td>
                {pdf.fileUrl && (
                  <a href={pdf.fileUrl} target="_blank" rel="noreferrer">
                    {pdf.fileUrl}
                  </a>
                )}
              </td>
              <td className="text-end">
                <button
                  type="button"
                  className="btn btn-warning btn-sm"
                  onClick={() => handleEdit(pdf)}
                >
                  Edit
                </button>{" "}
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(pdf)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {pdfs.length === 0 && <p className="text-muted">No PDFs yet.</p>}
    </div>
  );
}
