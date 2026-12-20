import { useState } from "react";
import type { SubmitEvent } from "react";
import { getErrorMessage } from "../../../helper/helper";
import teacherRoute, {
  type ChapterDetail,
  type ChapterImportantQuestion,
} from "../teacherRoute";
import RightPanel from "../../../component/rightPanel";
import RichTextEditor from "../../../component/RichTextEditor";
import { useToast } from "../../../component/Toast";
import { useConfirm } from "../../../component/Confirm";
import BulkImportImportantQuestion from "./bulkImportImportantQuestion";

const stripHtml = (html: string) => html.replace(/<[^>]*>/g, "").trim();

const emptyForm = { question: "", answer: "" };

export default function ImportantQuestion({
  chapterId,
  questions,
  onUpdate,
}: {
  chapterId: string;
  questions: ChapterImportantQuestion[];
  onUpdate: (chapter: ChapterDetail) => void;
}) {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [questionError, setQuestionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const resetForm = () => {
    setForm(emptyForm);
    setQuestionError("");
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setQuestionError("");
    setEditingId(null);
    setShowForm(true);
  };

  const handleEdit = (item: ChapterImportantQuestion) => {
    setForm({ question: item.question, answer: item.answer ?? "" });
    setQuestionError("");
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!stripHtml(form.question)) {
      setQuestionError("Question is required");
      return;
    }

    try {
      setSaving(true);
      const res = editingId
        ? await teacherRoute.updateChapterImportantQuestion(
            chapterId,
            editingId,
            form,
          )
        : await teacherRoute.addChapterImportantQuestion(chapterId, form);
      onUpdate(res.data);
      showToast(
        editingId
          ? "Important question updated successfully."
          : "Important question added successfully.",
      );
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not save important question."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ChapterImportantQuestion) => {
    const ok = await confirm("Delete this important question?", {
      variant: "danger",
    });
    if (!ok) return;
    try {
      const res = await teacherRoute.deleteChapterImportantQuestion(
        chapterId,
        item.id,
      );
      onUpdate(res.data);
      showToast("Important question deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not delete important question."),
        "error",
      );
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-end mb-3">
        <BulkImportImportantQuestion chapterId={chapterId} onImported={onUpdate} />
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={openAddForm}
        >
          + Add Question
        </button>
      </div>

      <RightPanel
        isOpen={showForm}
        onClose={resetForm}
        title={editingId ? "Edit important question" : "Add important question"}
      >
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Question</label>
            <RichTextEditor
              value={form.question}
              onChange={(value) => {
                setForm((prev) => ({ ...prev, question: value }));
                setQuestionError("");
              }}
              placeholder="Write the question — use the ƒ button to insert a LaTeX formula..."
            />
            {questionError && (
              <div className="text-danger mt-1">{questionError}</div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label">Answer (optional)</label>
            <RichTextEditor
              value={form.answer}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, answer: value }))
              }
              placeholder="Write a model answer — use the ƒ button to insert a LaTeX formula..."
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
            <th>Question</th>
            <th>Answer</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {questions.map((item, index) => (
            <tr key={item.id}>
              <td>{index + 1}</td>
              <td
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: item.question }}
              />
              <td
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: item.answer ?? "" }}
              />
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
      {questions.length === 0 && (
        <p className="text-muted">No important questions yet.</p>
      )}
    </div>
  );
}
