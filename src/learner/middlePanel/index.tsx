import { useState, type ReactNode } from "react";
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
  // Not persisted — a bookmark/save feature doesn't exist yet, this is
  // just a visual toggle for the current session.
  const [savedChapterIds, setSavedChapterIds] = useState<Set<string>>(
    new Set(),
  );

  let body: ReactNode = null;

  if (view.kind === "chapter") {
    const chapterIndex = chapters.findIndex((c) => c.id === view.chapterId);
    const chapter = chapterIndex >= 0 ? chapters[chapterIndex] : chapters[0];
    const resolvedIndex = chapterIndex >= 0 ? chapterIndex : 0;
    const prevChapter = chapters[resolvedIndex - 1];
    const nextChapter = chapters[resolvedIndex + 1];
    const isCompleted = chapter ? completedChapterIds.has(chapter.id) : false;
    const isSaved = chapter ? savedChapterIds.has(chapter.id) : false;

    const toggleSaved = () => {
      if (!chapter) return;
      setSavedChapterIds((prev) => {
        const next = new Set(prev);
        if (next.has(chapter.id)) next.delete(chapter.id);
        else next.add(chapter.id);
        return next;
      });
    };

    body = (
      <>
        {chapter && (
          <div className="chapter-view-head">
            <p className="chapter-breadcrumb">
              {subjectName || "Subject"}
              <span className="breadcrumb-sep">›</span>
              Chapter {resolvedIndex + 1}
            </p>
            <div className="chapter-view-top">
              <div className="chapter-view-heading">
                <h2 className="chapter-view-title">{chapter.chapterTitle}</h2>
                {chapter.chapterDesc && (
                  <p className="chapter-view-desc">{chapter.chapterDesc}</p>
                )}
              </div>
              <button
                className={`chapter-save-btn ${isSaved ? "saved" : ""}`}
                onClick={toggleSaved}
              >
                <span className="chapter-save-icon">{isSaved ? "★" : "☆"}</span>
                Save
              </button>
            </div>
          </div>
        )}

        <ContentPanel key={chapter?.id} chapter={chapter} />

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
              ← Previous
            </button>
            <button
              className="chapter-complete-btn"
              disabled={isCompleted}
              onClick={() => onMarkComplete(chapter.id, nextChapter?.id)}
            >
              {isCompleted
                ? "✓ Completed"
                : nextChapter
                  ? "Mark complete & next →"
                  : "Mark complete"}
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
    <section className="content-panel">
      {view.kind !== "chapter" && (
        <button className="middle-close-btn" onClick={onClose}>
          <span className="middle-close-icon">✕</span> Back to your lesson
        </button>
      )}
      {body}
    </section>
  );
}
