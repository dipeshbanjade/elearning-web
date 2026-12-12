import { useState } from "react";
import { mockDiscussion, mockVideoQuestions } from "../../data/mockDashboard";
import type { ChapterVideoItem } from "../types";
import VideoPlayer from "../videoPlayer";
import AskQuestionBox from "../askQuestionBox";
import DiscussionBoard from "../discussionBoard";

interface Props {
  videos: ChapterVideoItem[];
}

export default function LearningPanel({ videos }: Props) {
  const [selectedId, setSelectedId] = useState(videos[0]?.id ?? "");
  const selected = videos.find((v) => v.id === selectedId) ?? videos[0];

  if (videos.length === 0) {
    return <p className="side-panel-empty">No videos for this chapter yet.</p>;
  }

  const questions = mockVideoQuestions[selected.id] ?? [];
  const discussion = mockDiscussion[selected.id] ?? [];

  return (
    <div className="learning-panel">
      {videos.length > 1 && (
        <div className="video-list">
          {videos.map((v) => (
            <button
              key={v.id}
              className={`video-list-item ${v.id === selected.id ? "active" : ""}`}
              onClick={() => setSelectedId(v.id)}
            >
              {v.title ?? "Untitled video"}
            </button>
          ))}
        </div>
      )}

      <VideoPlayer video={selected} />
      <AskQuestionBox videoId={selected.id} questions={questions} />
      <DiscussionBoard videoId={selected.id} messages={discussion} />
    </div>
  );
}
