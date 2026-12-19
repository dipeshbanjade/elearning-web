import { Check } from "lucide-react";
import type { Chapter } from "../types";

interface Props {
  chapter: Chapter;
  index: number;
  isActive: boolean;
  isCompleted: boolean;
  onSelect: () => void;
}

export default function ChapterItem({
  chapter,
  index,
  isActive,
  isCompleted,
  onSelect,
}: Props) {
  const topicCount = chapter.chapterContent.length;

  return (
    <button
      className={`chapter-item ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
      onClick={onSelect}
    >
      <span className="chapter-item-number">
        {isCompleted ? <Check size={13} /> : index + 1}
      </span>
      <span className="chapter-item-text">
        <span className="chapter-item-title">{chapter.chapterTitle}</span>
        <span className="chapter-item-meta">
          {topicCount} {topicCount === 1 ? "topic" : "topics"}
          {isActive && !isCompleted && " · In progress"}
        </span>
      </span>
    </button>
  );
}
