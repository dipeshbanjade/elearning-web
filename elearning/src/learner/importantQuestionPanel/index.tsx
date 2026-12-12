import { useState } from "react";
import type { ChapterImportantQuestionItem } from "../types";

interface Props {
  chapterTitle: string;
  questions: ChapterImportantQuestionItem[];
}

export default function ImportantQuestionPanel({
  chapterTitle,
  questions,
}: Props) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (questions.length === 0) {
    return (
      <p className="side-panel-empty">
        No important questions for this chapter yet.
      </p>
    );
  }

  const toggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <div className="practice-panel">
      <h2 className="practice-title">{chapterTitle} — Important Questions</h2>

      <div className="chapter-content-list">
        {questions.map((item, index) => {
          const isOpen = item.id === openId;
          const hasAnswer = Boolean(item.answer?.trim());

          return (
            <div className="chapter-content-item" key={item.id}>
              <button
                type="button"
                className="chapter-content-head"
                onClick={() => hasAnswer && toggle(item.id)}
                disabled={!hasAnswer}
              >
                <h4 className="chapter-content-title">
                  <span className="practice-number">Q{index + 1}.</span>{" "}
                  <span
                    className="rich-content"
                    dangerouslySetInnerHTML={{ __html: item.question }}
                  />
                </h4>
                {hasAnswer && (
                  <span className="chapter-content-toggle">
                    {isOpen ? "−" : "+"}
                  </span>
                )}
              </button>

              {isOpen && hasAnswer && (
                <div
                  className="chapter-content-body rich-content"
                  dangerouslySetInnerHTML={{ __html: item.answer ?? "" }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
