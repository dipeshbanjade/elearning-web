import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import paperApi from "../api/paperApi";
import type { ExamPaper } from "../types";
import { getErrorMessage } from "../../helper/helper";
import { useToast } from "../../component/Toast";
import { useConfirm } from "../../component/Confirm";
import Loading from "../../helper/Loading";

export default function PaperList() {
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith("/teacher")
    ? "/teacher"
    : "/admin";
  const { showToast } = useToast();
  const confirm = useConfirm();
  const [papers, setPapers] = useState<ExamPaper[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPapers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await paperApi.fetchPapers();
      setPapers(res?.data ?? []);
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not load papers."), "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await fetchPapers();
    })();
    return () => {
      ignore = true;
    };
  }, [fetchPapers]);

  const handleDelete = async (paperId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await confirm("Delete this paper?", { variant: "danger" });
    if (!ok) return;
    try {
      await paperApi.deletePaper(paperId);
      await fetchPapers();
      showToast("Paper deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not delete paper."), "error");
    }
  };

  const subjectName = (_paper: ExamPaper) => "-";

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h1 className="page-title mb-1">Exam Papers</h1>
          <p className="text-muted mb-0">
            Create and manage exam papers built from your templates.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate(`${basePath}/exam/papers/new`)}
        >
          + New Paper
        </button>
      </div>

      {loading ? (
        <Loading />
      ) : papers.length === 0 ? (
        <p className="text-muted">
          No papers yet — create one to get started.
        </p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Last updated</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {papers.map((paper) => (
                <tr
                  key={paper.id}
                  style={{ cursor: "pointer" }}
                  onClick={() =>
                    navigate(`${basePath}/exam/papers/${paper.id}/edit`)
                  }
                >
                  <td>{paper.title}</td>
                  <td>{subjectName(paper)}</td>
                  <td>
                    <span
                      className="sa-notice-badge"
                      style={{ textTransform: "capitalize" }}
                    >
                      {paper.status}
                    </span>
                  </td>
                  <td>{new Date(paper.updatedAt).toLocaleDateString()}</td>
                  <td
                    className="text-end"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary me-2"
                      onClick={() =>
                        navigate(
                          `${basePath}/exam/papers/${paper.id}/preview`,
                        )
                      }
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={(e) => handleDelete(paper.id, e)}
                    >
                      Delete
                    </button>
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
