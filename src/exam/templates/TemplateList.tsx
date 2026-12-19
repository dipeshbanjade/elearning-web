import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FileText, Trash2 } from "lucide-react";
import templateApi from "../api/templateApi";
import type { ExamTemplate } from "../types";
import { getErrorMessage } from "../../helper/helper";
import { useToast } from "../../component/Toast";
import { useConfirm } from "../../component/Confirm";
import Loading from "../../helper/Loading";

export default function TemplateList() {
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith("/teacher")
    ? "/teacher"
    : "/admin";
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [templates, setTemplates] = useState<ExamTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const res = await templateApi.fetchTemplates();
      setTemplates(res?.data ?? []);
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not load templates."), "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchTemplates();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchTemplates]);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await confirm("Delete this template?", { variant: "danger" });
    if (!ok) return;
    try {
      await templateApi.deleteTemplate(id);
      await fetchTemplates();
      showToast("Template deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not delete template."), "error");
    }
  };

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h1 className="page-title mb-1">Exam Templates</h1>
          <p className="text-muted mb-0">
            Design reusable headers and question-section structure for exam
            papers.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate(`${basePath}/exam/templates/new`)}
        >
          + New Template
        </button>
      </div>

      {loading ? (
        <Loading />
      ) : templates.length === 0 ? (
        <p className="text-muted">
          No templates yet — create one to get started.
        </p>
      ) : (
        <div className="tag-folder-grid">
          {templates.map((template) => {
            const totalMarks = template.sections.reduce(
              (sum, section) =>
                sum + section.numQuestions * section.marksPerQuestion,
              0,
            );
            return (
              <div
                key={template.id}
                className="tag-folder-card"
                onClick={() =>
                  navigate(`${basePath}/exam/templates/${template.id}/edit`)
                }
              >
                <button
                  type="button"
                  className="tag-folder-edit-btn"
                  title="Delete template"
                  aria-label={`Delete ${template.name}`}
                  onClick={(e) => handleDelete(template.id, e)}
                >
                  <Trash2 size={13} />
                </button>
                <span className="tag-folder-icon">
                  <FileText size={14} />
                </span>
                <span>{template.name}</span>
                <span className="tag-folder-unit">
                  {template.sections.length} section
                  {template.sections.length === 1 ? "" : "s"}
                  {totalMarks > 0 ? ` · ${totalMarks} marks` : ""}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
