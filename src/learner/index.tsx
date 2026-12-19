import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { mockProgress } from "../data/mockDashboard";
import LeftPanel from "./leftPanel";
import MiddlePanel from "./middlePanel";
import RightPanel from "./rightPanel";
import type { MiddleView } from "./middleView";
import learnerApi from "../api/learner";
import { getStoredUser } from "../helper/helper";
import Loading from "../helper/Loading";
import type {
  Chapter,
  LiveClassItem,
  SidebarAssignment,
  SubjectListItem,
} from "./types";
import ChangePassword from "./changePassword";

// Chapter-completion isn't tracked by the backend yet — kept client-side
// per browser so the "N of M done" sidebar progress and the "Mark
// complete & next" button have something real to drive them instead of
// a fabricated number.
const COMPLETED_CHAPTERS_KEY = "learnerCompletedChapters";

const loadCompletedChapterIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem(COMPLETED_CHAPTERS_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
};

interface InitData {
  subjectList?: SubjectListItem[];
  selectedSubjectId?: string;
  chapters: Chapter[];
}

export default function Dashboard() {
  const location = useLocation();
  // Seeded once from whatever was cached at login, so the list isn't
  // empty on first render. The init fetch below refreshes it with the
  // live server copy right after mount.
  const [subjectList, setSubjectList] = useState<SubjectListItem[]>(
    () => (getStoredUser()?.subjectList as SubjectListItem[] | undefined) ?? [],
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(
    null,
  );
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [notices, setNotices] = useState<
    import("../data/mockDashboard").Notice[]
  >([]);
  const [liveClasses, setLiveClasses] = useState<LiveClassItem[]>([]);

  // What the learner was actually studying — kept around separately so the
  // chapter list still highlights it, and the close button knows where to
  // send them back to, even while progress/assignment/notice is open.
  const [lastChapterId, setLastChapterId] = useState<string | null>(null);

  const [view, setView] = useState<MiddleView>({
    kind: "chapter",
    chapterId: "",
  });
  const [completedChapterIds, setCompletedChapterIds] = useState<Set<string>>(
    loadCompletedChapterIds,
  );
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);

  const applyInitData = (data: InitData) => {
    if (data.subjectList) setSubjectList(data.subjectList);
    setChapters(data.chapters);
    const firstChapter = data.chapters[0];
    setSelectedSubjectId(
      data.selectedSubjectId ?? firstChapter?.subSubCategoryId ?? null,
    );
    const firstChapterId = firstChapter?.id ?? null;
    setLastChapterId(firstChapterId);
    setView({ kind: "chapter", chapterId: firstChapterId ?? "" });
  };

  // Runs once on mount — no subjectId, so the backend resolves a sane
  // default subject on its own.
  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        setInitLoading(true);
        const res = await learnerApi.fetchLearnerinitData();
        if (!ignore && res?.data) applyInitData(res.data);
      } catch (error) {
        if (!ignore) setInitError("Could not load your subjects.");
        console.error(error);
      } finally {
        if (!ignore) setInitLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const fetchLiveClasses = () => {
      learnerApi
        .fetchUpcomingLiveClasses()
        .then((res) => setLiveClasses(res?.data ?? []))
        .catch((error) => console.error(error));
    };
    fetchLiveClasses();
    // Re-poll so an "upcoming" class flips to "live" without a page reload.
    const interval = setInterval(fetchLiveClasses, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    learnerApi
      .fetchNotices()
      .then((res) => {
        setNotices(
          (res?.data ?? []).map((notice: any) => ({
            id: notice.id,
            subjectId: "",
            title: notice.title,
            message: notice.description,
            teacher: `${notice.authorRole === "sup" ? "Admin" : "Teacher"} · ${notice.authorName}`,
            postedAt: notice.createdAt,
            authorRole: notice.authorRole,
            image: notice.image,
            video: notice.video,
            gradeName: notice.grade?.name,
          })),
        );
      })
      .catch((error) => console.error(error));
  }, []);

  // On mobile the chapter list lives off-screen as a drawer instead of
  // stacking above the lesson — closed by default so the lesson is what
  // you land on.
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Stop the page underneath from scrolling while the drawer is open,
  // otherwise it can shift behind the backdrop while it's sliding shut.
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const handleSubjectChange = async (subjectId: string) => {
    try {
      setInitLoading(true);
      const res = await learnerApi.fetchLearnerinitData(subjectId);
      if (res?.data) applyInitData(res.data);
      setSidebarOpen(false);
    } catch (error) {
      setInitError("Could not switch subjects.");
      console.error(error);
    } finally {
      setInitLoading(false);
    }
  };

  const handleSelectChapter = (chapterId: string) => {
    setView({ kind: "chapter", chapterId });
    setLastChapterId(chapterId);
    setSidebarOpen(false);
  };

  const handleMarkComplete = (chapterId: string, nextChapterId?: string) => {
    setCompletedChapterIds((prev) => {
      if (prev.has(chapterId)) return prev;
      const next = new Set(prev).add(chapterId);
      localStorage.setItem(
        COMPLETED_CHAPTERS_KEY,
        JSON.stringify([...next]),
      );
      return next;
    });
    if (nextChapterId) {
      setView({ kind: "chapter", chapterId: nextChapterId });
      setLastChapterId(nextChapterId);
    }
  };

  if (initLoading) return <Loading />;

  if (initError) {
    return (
      <div className="dashboard-page">
        <p className="side-panel-empty">{initError}</p>
      </div>
    );
  }

  const subjectName =
    subjectList.find((s) => s.id === selectedSubjectId)?.name ?? "";

  // Every assignment across the subject's chapters, tagged with which
  // chapter it belongs to — used for both the full assignment list and the
  // sidebar's "upcoming only" preview below.
  const allAssignments: SidebarAssignment[] = chapters.flatMap((chapter) =>
    chapter.chapterAssignment.map((assignment) => ({
      ...assignment,
      chapterTitle: chapter.chapterTitle,
    })),
  );

  const now = new Date();
  const sidebarAssignment = allAssignments.filter(
    (assignment) => assignment.deadline && new Date(assignment.deadline) >= now,
  );

  return (
    <div className="dashboard-page">
      <button
        className="mobile-sidebar-toggle"
        onClick={() => setSidebarOpen(true)}
      >
        <span className="mobile-toggle-icon">☰</span> Chapters
      </button>

      <div className="dashboard-grid">
        <div
          className={`sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
          onClick={() => setSidebarOpen(false)}
        />

        <LeftPanel
          key={`left-${selectedSubjectId}`}
          subjectList={subjectList}
          selectedSubjectId={selectedSubjectId}
          onSubjectChange={handleSubjectChange}
          chapters={chapters}
          activeChapterId={lastChapterId}
          completedChapterIds={completedChapterIds}
          onSelectChapter={handleSelectChapter}
          mobileOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        {location.pathname === "/change-password" ? (
          <div className="content-panel">
            <ChangePassword />
          </div>
        ) : (
          <MiddlePanel
            view={view}
            chapters={chapters}
            assignments={allAssignments}
            subjectId={selectedSubjectId ?? ""}
            subjectName={subjectName}
            completedChapterIds={completedChapterIds}
            onMarkComplete={handleMarkComplete}
            onNavigate={setView}
            onClose={() =>
              setView({ kind: "chapter", chapterId: lastChapterId ?? "" })
            }
            notices={notices}
          />
        )}

        <RightPanel
          key={`right-${selectedSubjectId}`}
          subjectId={selectedSubjectId ?? ""}
          progress={mockProgress[selectedSubjectId ?? ""] ?? []}
          chaptersTotal={chapters.length}
          chaptersDone={
            chapters.filter((c) => completedChapterIds.has(c.id)).length
          }
          assignments={sidebarAssignment}
          onOpenProgress={() => setView({ kind: "progress" })}
          onOpenAssignment={(assignmentId) =>
            setView({ kind: "assignment", assignmentId })
          }
          onOpenAllAssignments={() => setView({ kind: "assignments-all" })}
          onOpenNotice={(noticeId) => setView({ kind: "notice", noticeId })}
          onOpenAllNotices={() => setView({ kind: "notices-all" })}
          notices={notices}
          liveClasses={liveClasses}
        />
      </div>
    </div>
  );
}
