import { useState } from "react";
import type { SubmitEvent } from "react";
import { getErrorMessage } from "../../../helper/helper";
import teacherRoute, {
  type ChapterDetail,
  type ChapterPractice,
} from "../teacherRoute";
import RightPanel from "../../../component/rightPanel";
import RichTextEditor from "../../../component/RichTextEditor";
import { useToast } from "../../../component/Toast";
import { useConfirm } from "../../../component/Confirm";
import BulkImportPractice from "./bulkImportPractice";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

const stripHtml = (html: string) => html.replace(/<[^>]*>/g, "").trim();

const emptyPracticeForm = {
  question: "",
  options: ["", "", "", ""],
  answer: "",
};

export default function PracticeQuestion({
  chapterId,
  practices,
  onUpdate,
}: {
  chapterId: string;
  practices: ChapterPractice[];
  onUpdate: (chapter: ChapterDetail) => void;
}) {
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyPracticeForm);
  const [questionError, setQuestionError] = useState("");
  const [optionsError, setOptionsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const resetForm = () => {
    setForm(emptyPracticeForm);
    setQuestionError("");
    setOptionsError("");
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setForm(emptyPracticeForm);
    setQuestionError("");
    setOptionsError("");
    setEditingId(null);
    setShowForm(true);
  };

  const setOption = (index: number, value: string) => {
    setForm((prev) => {
      const options = [...prev.options];
      options[index] = value;
      return { ...prev, options };
    });
    setOptionsError("");
  };

  const handleEdit = (practice: ChapterPractice) => {
    const options = OPTION_LETTERS.map((_, i) => practice.option?.[i] ?? "");
    setForm({
      question: practice.question,
      options,
      answer: OPTION_LETTERS.includes(practice.answer as any)
        ? practice.answer
        : "",
    });
    setQuestionError("");
    setOptionsError("");
    setEditingId(practice.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const questionText = stripHtml(form.question);
    if (!questionText) {
      setQuestionError("Question is required");
      return;
    }

    if (form.options.some((o) => !stripHtml(o))) {
      setOptionsError("All four options (A–D) are required");
      return;
    }

    if (!form.answer) {
      setOptionsError("Select which option is correct");
      return;
    }

    const payload = {
      question: form.question,
      option: form.options,
      answer: form.answer,
    };

    try {
      setSaving(true);
      const res = editingId
        ? await teacherRoute.updateChapterPractice(chapterId, editingId, payload)
        : await teacherRoute.addChapterPractice(chapterId, payload);
      onUpdate(res.data);
      showToast(
        editingId
          ? "Practice question updated successfully."
          : "Practice question added successfully.",
      );
      resetForm();
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not save practice question."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (practice: ChapterPractice) => {
    const ok = await confirm("Delete this practice question?", {
      variant: "danger",
    });
    if (!ok) return;
    try {
      const res = await teacherRoute.deleteChapterPractice(
        chapterId,
        practice.id,
      );
      onUpdate(res.data);
      showToast("Practice question deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(
        getErrorMessage(error, "Could not delete practice question."),
        "error",
      );
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-end mb-3">
        <BulkImportPractice chapterId={chapterId} onImported={onUpdate} />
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
        title={editingId ? "Edit practice question" : "Add practice question"}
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

          {OPTION_LETTERS.map((letter, i) => (
            <div className="mb-3" key={letter}>
              <label className="form-label">Option {letter}</label>
              <RichTextEditor
                value={form.options[i]}
                onChange={(value) => setOption(i, value)}
                placeholder={`Option ${letter} — use the ƒ button for a LaTeX formula...`}
              />
            </div>
          ))}
          {optionsError && (
            <div className="text-danger mt-1 mb-3">{optionsError}</div>
          )}

          <div className="mb-3">
            <label className="form-label">Correct answer</label>
            <select
              className="form-select"
              value={form.answer}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, answer: e.target.value }));
                setOptionsError("");
              }}
            >
              <option value="">Select the correct option…</option>
              {OPTION_LETTERS.map((letter) => (
                <option key={letter} value={letter}>
                  Option {letter}
                </option>
              ))}
            </select>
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
            <th>Options</th>
            <th>Answer</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {practices.map((practice, index) => (
            <tr key={practice.id}>
              <td>{index + 1}</td>
              <td
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: practice.question }}
              />
              <td>
                {(practice.option ?? [])
                  .map((o, i) => `${OPTION_LETTERS[i] ?? i + 1}) ${stripHtml(o)}`)
                  .join("  ")}
              </td>
              <td>{practice.answer}</td>
              <td className="text-end">
                <button
                  type="button"
                  className="btn btn-warning btn-sm"
                  onClick={() => handleEdit(practice)}
                >
                  Edit
                </button>{" "}
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(practice)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {practices.length === 0 && (
        <p className="text-muted">No practice questions yet.</p>
      )}
    </div>
  );
}
