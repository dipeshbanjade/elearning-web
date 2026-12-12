import { useEffect, useState } from "react";
import type { ChapterPdfItem } from "../types";
import teacherRoute from "../../admin/teacher/teacherRoute";

interface Props {
  chapterId: string;
  pdfs: ChapterPdfItem[];
}

export default function NotebookPanel({ chapterId, pdfs }: Props) {
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openPdf, setOpenPdf] = useState<ChapterPdfItem | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    (async () => {
      try {
        const entries = await Promise.all(
          pdfs.map(async (pdf) => {
            const url = await teacherRoute.fetchLearnerPdf(chapterId, pdf.id);
            urls.push(url);
            return [
              pdf.id,
              `${url}#toolbar=0&navpanes=0&scrollbar=1`,
            ] as const;
          }),
        );
        if (active) setFileUrls(Object.fromEntries(entries));
      } catch (error) {
        console.error(error);
        if (active) setError("This book could not be opened.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [chapterId, pdfs]);

  if (pdfs.length === 0) {
    return (
      <div className="notebook-panel">
        <p className="side-panel-empty">
          No PDFs uploaded for this chapter yet.
        </p>
      </div>
    );
  }

  return (
    <div
      className="notebook-panel"
      onContextMenu={(event) => event.preventDefault()}
      onDragStart={(event) => event.preventDefault()}
    >
      <div className="notebook-reader-notice">
        <strong>Protected reading view</strong>
        <span>PDF and image files are available for viewing only.</span>
      </div>
      {error && <p className="alert alert-warning py-2">{error}</p>}
      {pdfs.map((pdf) => (
        <div className="notebook-item" key={pdf.id}>
          <div className="notebook-head">
            <button
              type="button"
              className="notebook-title notebook-title-button"
              onClick={() => {
                setOpenPdf(pdf);
                setZoom(1);
              }}
            >
              {pdf.title ?? "Untitled PDF"}
            </button>
            <button
              type="button"
              className="notebook-open-link notebook-view-button"
              onClick={() => {
                setOpenPdf(pdf);
                setZoom(1);
              }}
            >
              Open full view
            </button>
          </div>

          {loading && (
            <p className="side-panel-empty">Opening protected book...</p>
          )}
          {!loading && fileUrls[pdf.id] && (
            <iframe
              className="notebook-pdf-frame"
              src={fileUrls[pdf.id]}
              title={pdf.title ?? "PDF"}
              onContextMenu={(event) => event.preventDefault()}
            />
          )}
        </div>
      ))}

      {openPdf && fileUrls[openPdf.id] && (
        <div
          className="notebook-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${openPdf.title ?? "PDF"} full view`}
          onContextMenu={(event) => event.preventDefault()}
        >
          <div className="notebook-modal-head">
            <strong>{openPdf.title ?? "Untitled PDF"}</strong>
            <div className="notebook-zoom-controls">
              <button
                type="button"
                onClick={() => setZoom((value) => Math.max(0.75, value - 0.25))}
                aria-label="Zoom out"
              >
                -
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((value) => Math.min(2, value + 0.25))}
                aria-label="Zoom in"
              >
                +
              </button>
              <button type="button" onClick={() => setZoom(1)}>
                Reset
              </button>
              <button
                type="button"
                onClick={() => setOpenPdf(null)}
                aria-label="Close full view"
              >
                Close
              </button>
            </div>
          </div>
          <div className="notebook-modal-body">
            <div
              style={{
                width: `${100 / zoom}%`,
                height: `${100 / zoom}%`,
                transform: `scale(${zoom})`,
                transformOrigin: "top left",
              }}
            >
              <iframe
                className="notebook-pdf-frame notebook-pdf-frame-large"
                src={fileUrls[openPdf.id]}
                title={openPdf.title ?? "PDF"}
                onContextMenu={(event) => event.preventDefault()}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
