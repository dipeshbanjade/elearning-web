import { useState } from "react";
import type { ChapterContentItem } from "../types";

interface Props {
  items: ChapterContentItem[];
}

export default function ChapterContentList({ items }: Props) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  if (items.length === 0) {
    return <p className="side-panel-empty">No written content for this chapter yet.</p>;
  }

  const toggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <div className="chapter-content-list">
      {items.map((item, index) => {
        const isOpen = item.id === openId;
        return (
          <div
            className={`chapter-content-item ${isOpen ? "open" : ""}`}
            key={item.id}
          >
            <button className="chapter-content-head" onClick={() => toggle(item.id)}>
              <span className="chapter-content-number">{index + 1}</span>
              <h4 className="chapter-content-title">{item.title}</h4>
              <span className="chapter-content-toggle">{isOpen ? "−" : "+"}</span>
            </button>

            {isOpen && (
              <div
                className="chapter-content-body rich-content"
                dangerouslySetInnerHTML={{ __html: item.content ?? "" }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
