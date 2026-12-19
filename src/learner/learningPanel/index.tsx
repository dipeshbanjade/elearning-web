import { useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { mockDiscussion, mockVideoQuestions } from "../../data/mockDashboard";
import type { ChapterVideoItem } from "../types";
import VideoPlayer from "../videoPlayer";
import AskQuestionBox from "../askQuestionBox";
import DiscussionBoard from "../discussionBoard";
import { useHorizontalScroll } from "../hooks/useHorizontalScroll";
import { getYoutubeThumbnailUrl } from "../youtubeUtils";

interface Props {
  videos: ChapterVideoItem[];
}

export default function LearningPanel({ videos }: Props) {
  const [selectedId, setSelectedId] = useState(videos[0]?.id ?? "");
  const selected = videos.find((v) => v.id === selectedId) ?? videos[0];
  const {
    ref: listRef,
    canScrollLeft,
    canScrollRight,
    scrollByStep,
  } = useHorizontalScroll<HTMLDivElement>();

  if (videos.length === 0) {
    return <p className="side-panel-empty">No videos for this chapter yet.</p>;
  }

  const questions = mockVideoQuestions[selected.id] ?? [];
  const discussion = mockDiscussion[selected.id] ?? [];

  return (
    <div className="learning-panel">
      <VideoPlayer video={selected} />

      {videos.length > 1 && (
        <div className="video-list-wrap">
          {canScrollLeft && (
            <button
              type="button"
              className="video-list-arrow video-list-arrow--left"
              onClick={() => scrollByStep(-1)}
              aria-label="Scroll playlist left"
            >
              <ChevronLeft size={16} />
            </button>
          )}

          <div className="video-list" ref={listRef}>
            {videos.map((v) => {
              const thumbnail = v.videoLinkUrl
                ? getYoutubeThumbnailUrl(v.videoLinkUrl)
                : null;
              return (
                <button
                  key={v.id}
                  className={`video-list-item ${v.id === selected.id ? "active" : ""}`}
                  onClick={() => setSelectedId(v.id)}
                >
                  <span className="video-list-thumb">
                    {thumbnail ? (
                      <img src={thumbnail} alt="" loading="lazy" />
                    ) : (
                      <span className="video-list-thumb-fallback">
                        <Play size={18} />
                      </span>
                    )}
                    <span className="video-list-thumb-play">
                      <Play size={14} />
                    </span>
                  </span>
                  <span className="video-list-title">
                    {v.title ?? "Untitled video"}
                  </span>
                </button>
              );
            })}
          </div>

          {canScrollRight && (
            <button
              type="button"
              className="video-list-arrow video-list-arrow--right"
              onClick={() => scrollByStep(1)}
              aria-label="Scroll playlist right"
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      )}

      <AskQuestionBox videoId={selected.id} questions={questions} />
      <DiscussionBoard videoId={selected.id} messages={discussion} />
    </div>
  );
}
