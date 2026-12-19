import type { Chapter } from "../types";
import ChapterItem from "../chapterItem";

interface Props {
  chapters: Chapter[];
  activeChapterId: string | null;
  completedChapterIds: Set<string>;
  onSelectChapter: (chapterId: string) => void;
}

export default function ChapterSidebar({
  chapters,
  activeChapterId,
  completedChapterIds,
  onSelectChapter,
}: Props) {
  const total = chapters.length;
  const done = chapters.filter((c) => completedChapterIds.has(c.id)).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className="chapter-sidebar">
      <div className="sidebar-head-row">
        <h3 className="sidebar-heading">Chapters</h3>
        {total > 0 && (
          <span className="sidebar-progress-label">
            {done} of {total} done
          </span>
        )}
      </div>

      {total > 0 && (
        <div className="progress-bar-track sidebar-progress-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}

      <div className="chapter-list">
        {chapters.map((chapter, index) => (
          <ChapterItem
            key={chapter.id}
            chapter={chapter}
            index={index}
            isActive={chapter.id === activeChapterId}
            isCompleted={completedChapterIds.has(chapter.id)}
            onSelect={() => onSelectChapter(chapter.id)}
          />
        ))}

        {chapters.length === 0 && (
          <p className="side-panel-empty">No chapters available yet.</p>
        )}
      </div>
    </div>
  );
}
