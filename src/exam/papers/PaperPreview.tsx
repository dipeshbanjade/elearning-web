import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Printer } from "lucide-react";
import paperApi from "../api/paperApi";
import type { ExamPaper } from "../types";
import HeaderCanvasView from "../components/HeaderCanvasView";
import Loading from "../../helper/Loading";
import { useToast } from "../../component/Toast";
import { getErrorMessage } from "../../helper/helper";

export default function ExamPaperPreview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [paper, setPaper] = useState<ExamPaper | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let ignore = false;
    (async () => {
      try {
        setLoading(true);
        const res = await paperApi.fetchPaperById(id);
        if (!ignore) setPaper(res?.data ?? null);
      } catch (error) {
        console.error(error);
        showToast(getErrorMessage(error, "Could not load paper."), "error");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [id, showToast]);

  if (loading) return <Loading />;
  if (!paper) return <p className="text-muted">Paper not found.</p>;

  return (
    <div className="exam-print-page-wrapper">
      <div className="exam-print-toolbar no-print">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => navigate(-1)}
        >
          ‹ Back
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => window.print()}
        >
          <Printer size={14} /> Print
        </button>
      </div>

      <div className="exam-a4-page">
        <HeaderCanvasView fields={paper.headerFields} width="100%" height={180} />

        <div className="exam-a4-body">
          {paper.sections.map((section) => (
            <div key={section.sectionId} className="exam-a4-section">
              <div className="exam-a4-section-title">
                {section.title}
                <span className="exam-a4-section-marks">
                  ({section.numQuestions} × {section.marksPerQuestion} ={" "}
                  {section.numQuestions * section.marksPerQuestion})
                </span>
              </div>
              <ol className="exam-a4-question-list">
                {section.questions.map((question) => (
                  <li key={question.questionId} className="exam-a4-question">
                    <div
                      className="exam-a4-question-text"
                      dangerouslySetInnerHTML={{
                        __html: question.text || "—",
                      }}
                    />
                    {question.options &&
                      question.options.filter(Boolean).length > 0 && (
                        <ul className="exam-a4-options">
                          {question.options
                            .filter(Boolean)
                            .map((option, i) => (
                              <li key={i}>
                                {String.fromCharCode(97 + i)}){" "}
                                <span
                                  dangerouslySetInnerHTML={{ __html: option }}
                                />
                              </li>
                            ))}
                        </ul>
                      )}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
