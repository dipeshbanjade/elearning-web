import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Library, Printer } from "lucide-react";
import templateApi from "../api/templateApi";
import paperApi from "../api/paperApi";
import type {
  ExamHeaderField,
  ExamPaperQuestion,
  ExamPaperSection,
  ExamTemplate,
  QuestionBankItem,
} from "../types";
import HeaderCanvasView from "../components/HeaderCanvasView";
import { getErrorMessage, getStoredUser } from "../../helper/helper";
import { useToast } from "../../component/Toast";
import Loading from "../../helper/Loading";
import RightPanel from "../../component/rightPanel";
import RichTextEditor from "../../component/RichTextEditor";
import teacherRoute from "../../admin/teacher/teacherRoute";
import superAdminRoute from "../../admin/superadmin/superAdminRoute";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

interface SubjectOption {
  _id: string;
  name: string;
}

const genId = (prefix: string) =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function ExamPaperBuilder() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith("/teacher")
    ? "/teacher"
    : "/admin";
  const role = getStoredUser()?.userRole;
  const { showToast } = useToast();

  const [step, setStep] = useState<"setup" | "edit">(isNew ? "setup" : "edit");
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  // Setup step
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [templates, setTemplates] = useState<ExamTemplate[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  // Edit step
  const [paperId, setPaperId] = useState<string | null>(isNew ? null : id ?? null);
  const [title, setTitle] = useState("");
  const [headerFields, setHeaderFields] = useState<ExamHeaderField[]>([]);
  const [sections, setSections] = useState<ExamPaperSection[]>([]);
  const [subSubCategoryId, setSubSubCategoryId] = useState("");

  // Question bank
  const [questionBank, setQuestionBank] = useState<QuestionBankItem[]>([]);
  const [bankSearch, setBankSearch] = useState("");
  const [bankSlot, setBankSlot] = useState<{
    sectionId: string;
    questionId: string;
  } | null>(null);

  const loadSetupOptions = useCallback(async () => {
    try {
      setLoading(true);
      const [templateRes] = await Promise.all([templateApi.fetchTemplates()]);
      setTemplates(templateRes?.data ?? []);

      if (role === "teacher") {
        const menuRes = await teacherRoute.fetchTeacherMenu();
        const options: SubjectOption[] = (menuRes?.assignMenu ?? []).flatMap(
          (category) =>
            category.grades.flatMap((grade) =>
              grade.subjects.map((subject) => ({
                _id: subject.subsubCatId,
                name: `${grade.subCatName} — ${subject.subsubcatName}`,
              })),
            ),
        );
        setSubjects(options);
      } else {
        const subRes = await superAdminRoute.getAllSubSubCategories(1, 1000);
        setSubjects(
          (subRes?.data ?? []).map((s: { id: number; name: string }) => ({
            _id: String(s.id),
            name: s.name,
          })),
        );
      }
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not load options."), "error");
    } finally {
      setLoading(false);
    }
  }, [role, showToast]);

  const loadPaper = useCallback(async () => {
    if (isNew || !id) return;
    try {
      setLoading(true);
      const res = await paperApi.fetchPaperById(id);
      if (res?.data) {
        setTitle(res.data.title);
        setHeaderFields(res.data.headerFields ?? []);
        // The backend normalizes options into a related table, so an
        // existing paper's questions come back with options as
        // {optionText, order} objects — flatten those to plain strings
        // to match the editor's string[] shape (new papers already use).
        setSections(
          (res.data.sections ?? []).map((section: any) => ({
            ...section,
            questions: (section.questions ?? []).map((question: any) => ({
              ...question,
              options: (question.options ?? []).map((option: any) =>
                typeof option === "string" ? option : option.optionText,
              ),
            })),
          })),
        );
        setSubSubCategoryId(String(res.data.subSubCategoryId));
      }
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not load paper."), "error");
    } finally {
      setLoading(false);
    }
  }, [id, isNew, showToast]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (ignore) return;
      if (isNew) await loadSetupOptions();
      else await loadPaper();
    })();
    return () => {
      ignore = true;
    };
  }, [isNew, loadSetupOptions, loadPaper]);

  useEffect(() => {
    if (!subSubCategoryId) return;
    let ignore = false;
    (async () => {
      try {
        const res = await paperApi.fetchQuestionBank(subSubCategoryId);
        if (!ignore) setQuestionBank(res?.data ?? []);
      } catch (error) {
        console.error(error);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [subSubCategoryId]);

  const handleContinueSetup = async () => {
    if (!selectedSubjectId || !selectedTemplateId) {
      showToast("Please select a subject and a template.", "error");
      return;
    }
    try {
      setLoading(true);
      const res = await templateApi.fetchTemplateById(selectedTemplateId);
      const template: ExamTemplate | undefined = res?.data;
      if (!template) {
        showToast("Could not load the selected template.", "error");
        return;
      }
      setHeaderFields(template.fields.map((field) => ({ ...field })));
      setSections(
        template.sections.map((section) => ({
          sectionId: section.sectionId,
          title: section.title,
          numQuestions: section.numQuestions,
          marksPerQuestion: section.marksPerQuestion,
          questions: Array.from({ length: section.numQuestions }, () => ({
            questionId: genId("q"),
            text: "",
            options: [],
            answer: "",
          })),
        })),
      );
      setSubSubCategoryId(selectedSubjectId);
      setStep("edit");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not load template."), "error");
    } finally {
      setLoading(false);
    }
  };

  const updateHeaderField = (fieldId: string, patch: Partial<ExamHeaderField>) => {
    setHeaderFields((prev) =>
      prev.map((field) =>
        field.fieldId === fieldId ? { ...field, ...patch } : field,
      ),
    );
  };

  const handleHeaderImageFile = (fieldId: string, file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      showToast("Image is too large — please use one under 2MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      updateHeaderField(fieldId, { value: String(reader.result ?? "") });
    reader.readAsDataURL(file);
  };

  const updateQuestion = (
    sectionId: string,
    questionId: string,
    patch: Partial<ExamPaperQuestion>,
  ) => {
    setSections((prev) =>
      prev.map((section) =>
        section.sectionId === sectionId
          ? {
              ...section,
              questions: section.questions.map((question) =>
                question.questionId === questionId
                  ? { ...question, ...patch }
                  : question,
              ),
            }
          : section,
      ),
    );
  };

  const pickBankQuestion = (item: QuestionBankItem) => {
    if (!bankSlot) return;
    updateQuestion(bankSlot.sectionId, bankSlot.questionId, {
      text: item.question,
      options: item.option,
      answer: item.answer,
      sourceQuestionId: item.questionId,
    });
    setBankSlot(null);
    setBankSearch("");
  };

  const filteredBank = useMemo(() => {
    const term = bankSearch.trim().toLowerCase();
    if (!term) return questionBank;
    return questionBank.filter(
      (item) =>
        item.question.toLowerCase().includes(term) ||
        item.chapterTitle.toLowerCase().includes(term),
    );
  }, [questionBank, bankSearch]);

  const handleSave = async (status?: "draft" | "final") => {
    if (!title.trim()) {
      showToast("Please name this paper.", "error");
      return;
    }
    try {
      setSaving(true);
      if (paperId) {
        await paperApi.updatePaper(paperId, {
          title,
          headerFields,
          sections,
          ...(status ? { status } : {}),
        });
        showToast("Paper saved successfully.");
      } else {
        const res = await paperApi.createPaper({
          title,
          subSubCategoryId,
          templateId: selectedTemplateId,
          headerFields,
          sections,
        });
        showToast("Paper created successfully.");
        if (res?.data?.id) {
          setPaperId(String(res.data.id));
          navigate(`${basePath}/exam/papers/${res.data.id}/edit`, {
            replace: true,
          });
        }
      }
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not save paper."), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  if (step === "setup") {
    return (
      <div>
        <h1 className="page-title mb-1">New Exam Paper</h1>
        <p className="text-muted mb-3">
          Choose the subject and the template to build this paper from.
        </p>

        <div className="mb-3" style={{ maxWidth: 400 }}>
          <label className="form-label">Subject</label>
          <select
            className="form-select"
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
          >
            <option value="">Select subject</option>
            {subjects.map((subject) => (
              <option key={subject._id} value={subject._id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3" style={{ maxWidth: 400 }}>
          <label className="form-label">Template</label>
          <select
            className="form-select"
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
          >
            <option value="">Select template</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
          {templates.length === 0 && (
            <div className="form-text">
              No templates yet — create one under Exam ▸ Templates first.
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleContinueSetup}
        >
          Continue
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-1">
        <h1 className="page-title mb-0">{isNew ? "New" : "Edit"} Exam Paper</h1>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => navigate(`${basePath}/exam/papers`)}
          >
            ‹ Back to papers
          </button>
          {paperId && (
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => navigate(`${basePath}/exam/papers/${paperId}/preview`)}
            >
              <Printer size={14} /> Preview / Print
            </button>
          )}
        </div>
      </div>

      <div className="mb-3" style={{ maxWidth: 400 }}>
        <label className="form-label">Paper title</label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. Class 12 Computer Science — Final Term"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <h2 className="sa-section-title">Header</h2>
      <div className="exam-builder-layout">
        <HeaderCanvasView fields={headerFields} width={700} height={200} />

        <div className="exam-builder-panel">
          {headerFields.length === 0 ? (
            <p className="text-muted small">This template has no header fields.</p>
          ) : (
            headerFields.map((field) => (
              <div className="mb-2" key={field.fieldId}>
                <label className="form-label small">{field.label}</label>
                {field.type === "logo" || field.type === "image" ? (
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control form-control-sm"
                    onChange={(e) =>
                      handleHeaderImageFile(field.fieldId, e.target.files?.[0])
                    }
                  />
                ) : (
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={field.value}
                    onChange={(e) =>
                      updateHeaderField(field.fieldId, { value: e.target.value })
                    }
                  />
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <h2 className="sa-section-title mt-4">Questions</h2>
      {sections.length === 0 ? (
        <p className="text-muted">This template has no sections.</p>
      ) : (
        sections.map((section) => (
          <div key={section.sectionId} className="exam-paper-section">
            <div className="exam-paper-section-head">
              <h3>{section.title}</h3>
              <span className="text-muted small">
                {section.numQuestions} × {section.marksPerQuestion} ={" "}
                {section.numQuestions * section.marksPerQuestion} marks
              </span>
            </div>

            {section.questions.map((question, index) => (
              <div key={question.questionId} className="exam-paper-question">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <strong>Q{index + 1}</strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() =>
                      setBankSlot({
                        sectionId: section.sectionId,
                        questionId: question.questionId,
                      })
                    }
                  >
                    <Library size={14} /> Pick from question bank
                  </button>
                </div>
                <RichTextEditor
                  value={question.text}
                  onChange={(value) =>
                    updateQuestion(section.sectionId, question.questionId, {
                      text: value,
                    })
                  }
                  placeholder="Write the question — use the ƒ button to insert a LaTeX formula..."
                />
                <div className="row g-2 mt-1">
                  <div className="col-8">
                    <label className="form-label small">
                      Options (one per line, optional)
                    </label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      value={(question.options ?? []).join("\n")}
                      onChange={(e) =>
                        updateQuestion(section.sectionId, question.questionId, {
                          options: e.target.value.split("\n"),
                        })
                      }
                    />
                  </div>
                  <div className="col-4">
                    <label className="form-label small">Answer (optional)</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={question.answer ?? ""}
                      onChange={(e) =>
                        updateQuestion(section.sectionId, question.questionId, {
                          answer: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))
      )}

      <div className="d-flex gap-2 mt-3">
        <button
          type="button"
          className="btn btn-success"
          onClick={() => handleSave()}
          disabled={saving}
        >
          {saving ? "Saving…" : "Save Draft"}
        </button>
        <button
          type="button"
          className="btn btn-outline-success"
          onClick={() => handleSave("final")}
          disabled={saving}
        >
          Mark as Final
        </button>
      </div>

      <RightPanel
        isOpen={bankSlot !== null}
        onClose={() => {
          setBankSlot(null);
          setBankSearch("");
        }}
        title="Pick from question bank"
      >
        <input
          type="text"
          className="form-control mb-3"
          placeholder="Search questions..."
          value={bankSearch}
          onChange={(e) => setBankSearch(e.target.value)}
        />
        {filteredBank.length === 0 ? (
          <p className="text-muted">
            No matching questions — write a new one directly in the field
            instead.
          </p>
        ) : (
          filteredBank.map((item) => (
            <div
              key={item.questionId}
              className="exam-bank-item"
              onClick={() => pickBankQuestion(item)}
            >
              <div className="exam-bank-item-chapter">{item.chapterTitle}</div>
              <div
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: item.question }}
              />
            </div>
          ))
        )}
      </RightPanel>
    </div>
  );
}
