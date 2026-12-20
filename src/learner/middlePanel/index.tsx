import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Maximize2, Minimize2, X } from "lucide-react";
import { mockProgress } from "../../data/mockDashboard";
import type { Notice } from "../../data/mockDashboard";
import type { MiddleView } from "../middleView";
import type { Chapter, SidebarAssignment } from "../types";
import ContentPanel from "../contentPanel";
import ProgressDetail from "../progressDetail";
import AssignmentDetail from "../assignmentDetail";
import AssignmentListView from "../assignmentListView";
import NoticeDetail from "../noticeDetail";
import NoticeListView from "../noticeListView";

interface Props {
  view: MiddleView;
  chapters: Chapter[];
  assignments: SidebarAssignment[];
  subjectId: string;
  subjectName: string;
  completedChapterIds: Set<string>;
  onMarkComplete: (chapterId: string, nextChapterId?: string) => void;
  onNavigate: (view: MiddleView) => void;
  onClose: () => void;
  notices: Notice[];
}

export default function MiddlePanel({
  view,
  chapters,
  assignments,
  subjectId,
  subjectName,
  completedChapterIds,
  onMarkComplete,
  onNavigate,
  onClose,
  notices,
}: Props) {
  // Lets the learner blow the chapter content up to fill the whole
  // screen (and, on phones, rotate into landscape) instead of reading
  // it squeezed into the middle column.
  const [isZoomed, setIsZoomed] = useState(false);

  // Exit zoom whenever the learner navigates elsewhere, so it doesn't
  // carry over to progress/assignment/notice views or a different chapter.
  useEffect(() => {
    setIsZoomed(false);
  }, [view]);

  useEffect(() => {
    if (!isZoomed) return;
    const docBody = document.body;
    const prevOverflow = docBody.style.overflow;
    docBody.style.overflow = "hidden";
    return () => {
      docBody.style.overflow = prevOverflow;
    };
  }, [isZoomed]);

  let body: ReactNode = null;

  if (view.kind === "chapter") {
    const chapterIndex = chapters.findIndex((c) => c.id === view.chapterId);
    const chapter = chapterIndex >= 0 ? chapters[chapterIndex] : chapters[0];
    const resolvedIndex = chapterIndex >= 0 ? chapterIndex : 0;
    const prevChapter = chapters[resolvedIndex - 1];
    const nextChapter = chapters[resolvedIndex + 1];
    const isCompleted = chapter ? completedChapterIds.has(chapter.id) : false;

    body = (
      <>
        {chapter && (
          <div className="chapter-view-head">
            <div className="chapter-view-head-row">
              <div className="chapter-view-head-text">
                <p className="chapter-breadcrumb">
                  {subjectName || "Subject"}
                  <span className="breadcrumb-sep">›</span>
                  Chapter {resolvedIndex + 1}
                </p>
                <div className="chapter-view-heading">
                  <h2 className="chapter-view-title">{chapter.chapterTitle}</h2>
                  {chapter.chapterDesc && (
                    <p className="chapter-view-desc">{chapter.chapterDesc}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                className={`content-zoom-btn ${isZoomed ? "active" : ""}`}
                onClick={() => setIsZoomed((z) => !z)}
                aria-label={isZoomed ? "Exit zoomed view" : "Zoom content"}
                aria-pressed={isZoomed}
              >
                {isZoomed ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
            </div>
          </div>
        )}

        <ContentPanel
          key={`${chapter?.id}-${view.tab ?? "content"}`}
          chapter={chapter}
          initialTab={view.tab}
        />

        {chapter && (
          <div className="chapter-nav-row">
            <button
              className="chapter-nav-btn"
              disabled={!prevChapter}
              onClick={() =>
                prevChapter &&
                onNavigate({ kind: "chapter", chapterId: prevChapter.id })
              }
            >
              <ArrowLeft size={14} /> Previous
            </button>
            <button
              className="chapter-complete-btn"
              disabled={isCompleted}
              onClick={() => onMarkComplete(chapter.id, nextChapter?.id)}
            >
              {isCompleted ? (
                <>
                  <Check size={14} /> Completed
                </>
              ) : nextChapter ? (
                <>
                  Mark complete & next <ArrowRight size={14} />
                </>
              ) : (
                "Mark complete"
              )}
            </button>
          </div>
        )}
      </>
    );
  } else if (view.kind === "progress") {
    body = (
      <ProgressDetail
        subjectName={subjectName}
        stats={mockProgress[subjectId] ?? []}
      />
    );
  } else if (view.kind === "assignment") {
    const assignment = assignments.find((a) => a.id === view.assignmentId);
    body = assignment ? (
      <AssignmentDetail key={assignment.id} assignment={assignment} />
    ) : (
      <p className="side-panel-empty">Assignment not found.</p>
    );
  } else if (view.kind === "assignments-all") {
    body = (
      <AssignmentListView
        assignments={assignments}
        onSelect={(assignmentId) =>
          onNavigate({ kind: "assignment", assignmentId })
        }
      />
    );
  } else if (view.kind === "notice") {
    const notice = notices.find((n) => n.id === view.noticeId);
    body = notice ? (
      <NoticeDetail notice={notice} />
    ) : (
      <p className="side-panel-empty">Notice not found.</p>
    );
  } else if (view.kind === "notices-all") {
    body = (
      <NoticeListView
        notices={notices}
        onSelect={(noticeId) => onNavigate({ kind: "notice", noticeId })}
      />
    );
  }

  return (
    <section
      className={`content-panel ${
        view.kind === "chapter" && isZoomed ? "content-panel--zoomed" : ""
      }`}
    >
      {view.kind !== "chapter" && (
        <button className="middle-close-btn" onClick={onClose}>
          <span className="middle-close-icon">
            <X size={11} />
          </span>
          Back to your lesson
        </button>
      )}
      {body}
    </section>
  );
}
