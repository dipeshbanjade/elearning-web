import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Pencil,
  Star,
  Video,
  type LucideIcon,
} from "lucide-react";

export type ContentTab =
  | "content"
  | "video"
  | "pdf"
  | "practice"
  | "assignment"
  | "important";

interface Props {
  activeTab: ContentTab;
  onChange: (tab: ContentTab) => void;
}

// "pdf"/Book is intentionally left out here — hidden from the learner
// side per request, but the tab id/type and its ContentPanel branch stay
// so it's a one-line change to bring back.
const TABS: { id: ContentTab; icon: LucideIcon; label: string }[] = [
  { id: "content", icon: FileText, label: "Content" },
  { id: "video", icon: Video, label: "Video" },
  { id: "practice", icon: Pencil, label: "Practice" },
  { id: "assignment", icon: ClipboardList, label: "Assignment" },
  { id: "important", icon: Star, label: "Important Qs" },
];

// How far one arrow click scrolls the strip, in pixels.
const SCROLL_STEP = 160;

export default function ContentTabs({ activeTab, onChange }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const updateArrows = () => {
      setCanScrollLeft(el.scrollLeft > 2);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    };

    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", updateArrows);
      observer.disconnect();
    };
  }, []);

  const scrollByStep = (direction: 1 | -1) => {
    scrollerRef.current?.scrollBy({
      left: direction * SCROLL_STEP,
      behavior: "smooth",
    });
  };

  return (
    <div className="content-tabs-wrap">
      {canScrollLeft && (
        <button
          type="button"
          className="content-tabs-arrow content-tabs-arrow--left"
          onClick={() => scrollByStep(-1)}
          aria-label="Scroll tabs left"
        >
          <ChevronLeft size={16} />
        </button>
      )}

      <div className="content-tabs" ref={scrollerRef}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`content-tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => onChange(tab.id)}
          >
            <span className="content-tab-icon">
              <tab.icon size={15} />
            </span>
            {tab.label}
          </button>
        ))}
      </div>

      {canScrollRight && (
        <button
          type="button"
          className="content-tabs-arrow content-tabs-arrow--right"
          onClick={() => scrollByStep(1)}
          aria-label="Scroll tabs right"
        >
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
}
