import type { ReactNode } from "react";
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
  onNavigate,
  onClose,
  notices,
}: Props) {
  let body: ReactNode = null;

  if (view.kind === "chapter") {
    const chapter =
      chapters.find((c) => c.id === view.chapterId) ?? chapters[0];
    body = <ContentPanel key={chapter?.id} chapter={chapter} />;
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
