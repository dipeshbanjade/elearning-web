import { ArrowRight } from "lucide-react";
import type { ProgressStat } from "../../data/mockDashboard";

interface Props {
  stats: ProgressStat[];
  chaptersTotal: number;
  chaptersDone: number;
  onOpen: () => void;
}

function ProgressDonut({ percent }: { percent: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, percent)) / 100);

  return (
    <svg viewBox="0 0 100 100" className="progress-donut" aria-hidden="true">
      <circle cx="50" cy="50" r={radius} className="progress-donut-track" />
      <circle
        cx="50"
        cy="50"
        r={radius}
        className="progress-donut-fill"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="55" textAnchor="middle" className="progress-donut-text">
        {percent}%
      </text>
    </svg>
  );
}

export default function ProgressPanel({
  stats,
  chaptersTotal,
  chaptersDone,
  onOpen,
}: Props) {
  const overall = stats.find((s) => s.label.toLowerCase().includes("overall"));
  const practice = stats.find((s) => s.label.toLowerCase().includes("practice"));
  const percent = overall?.value ?? (chaptersTotal > 0
    ? Math.round((chaptersDone / chaptersTotal) * 100)
    : 0);

  const hasAnything = stats.length > 0 || chaptersTotal > 0;

  return (
    <div className="progress-panel">
      <div className="progress-panel-head">
        <h3 className="side-panel-heading">My Progress</h3>
        <button className="progress-view-btn" onClick={onOpen}>
          Details <ArrowRight size={13} />
        </button>
      </div>

      {!hasAnything ? (
        <p className="side-panel-empty">No progress tracked for this subject yet.</p>
      ) : (
        <div className="progress-summary">
          <ProgressDonut percent={percent} />
          <ul className="progress-stat-list">
            <li>
              <span>Chapters</span>
              <strong>
                {chaptersDone}/{chaptersTotal}
              </strong>
            </li>
            {practice && (
              <li>
                <span>Practice score</span>
                <strong>{practice.value}%</strong>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
