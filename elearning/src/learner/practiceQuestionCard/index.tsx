import { useState } from "react";
import type { ChapterPracticeItem } from "../types";

const OPTION_LETTERS = ["A", "B", "C", "D"];

interface Props {
  question: ChapterPracticeItem;
  index: number;
}

export default function PracticeQuestionCard({ question, index }: Props) {
  const [selected, setSelected] = useState<number | null>(null);

  const pick = (optionIndex: number) => {
    if (selected !== null) return; // lock after first answer
    setSelected(optionIndex);
  };

  const correctIndex = OPTION_LETTERS.indexOf(
    (question.answer ?? "").trim().toUpperCase(),
  );

  return (
    <div className="practice-card">
      <p className="practice-question">
        <span className="practice-number">Q{index + 1}.</span>{" "}
        <span
          className="rich-content"
          dangerouslySetInnerHTML={{ __html: question.question }}
        />
      </p>

      <div className="practice-options">
        {question.option.map((option, i) => {
          const isCorrect = i === correctIndex;
          const isChosen = i === selected;
          let state = "";
          if (selected !== null) {
            if (isCorrect) state = "correct";
            else if (isChosen) state = "wrong";
          }

          return (
            <button
              key={i}
              className={`practice-option ${state}`}
              onClick={() => pick(i)}
              disabled={selected !== null}
            >
              <span className="practice-option-letter">
                {OPTION_LETTERS[i] ?? i + 1}
              </span>
              <span
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: option }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
