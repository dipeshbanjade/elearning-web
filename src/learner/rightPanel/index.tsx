import type { ProgressStat } from "../../data/mockDashboard";
import type { Notice } from "../../data/mockDashboard";
import type { LiveClassItem, SidebarAssignment } from "../types";
import ProgressPanel from "../progressPanel";
import AssignmentPanel from "../assignmentPanel";
import NoticePanel from "../noticePanel";
import LiveClassPanel from "../liveClassPanel";

interface Props {
  subjectId: string;
  progress: ProgressStat[];
  chaptersTotal: number;
  chaptersDone: number;
  assignments: SidebarAssignment[];
  onOpenProgress: () => void;
  onOpenAssignment: (assignmentId: string) => void;
  onOpenAllAssignments: () => void;
  onOpenNotice: (noticeId: string) => void;
  onOpenAllNotices: () => void;
  notices: Notice[];
  liveClasses: LiveClassItem[];
}

export default function RightPanel({
  progress,
  chaptersTotal,
  chaptersDone,
  assignments,
  onOpenProgress,
  onOpenAssignment,
  onOpenAllAssignments,
  onOpenNotice,
  onOpenAllNotices,
  notices,
  liveClasses,
}: Props) {
  return (
    <aside className="right-panel">
      <LiveClassPanel liveClasses={liveClasses} />
      <ProgressPanel
        stats={progress}
        chaptersTotal={chaptersTotal}
        chaptersDone={chaptersDone}
        onOpen={onOpenProgress}
      />
      <AssignmentPanel
        assignments={assignments}
        onSelect={onOpenAssignment}
        onViewAll={onOpenAllAssignments}
      />
      <NoticePanel
        notices={notices}
        onSelect={onOpenNotice}
        onViewAll={onOpenAllNotices}
      />
    </aside>
  );
}
