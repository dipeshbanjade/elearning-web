import type { LiveClassItem } from "../types";

interface Props {
  liveClasses: LiveClassItem[];
}

function formatWhen(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);

  const time = date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  if (date.toDateString() === now.toDateString()) return `Today, ${time}`;
  if (date.toDateString() === tomorrow.toDateString())
    return `Tomorrow, ${time}`;
  return `${date.toLocaleDateString([], { month: "short", day: "numeric" })}, ${time}`;
}

export default function LiveClassPanel({ liveClasses }: Props) {
  const live = liveClasses.find((lc) => lc.status === "live");
  const upcoming = liveClasses.filter((lc) => lc.status === "upcoming");

  if (!live && upcoming.length === 0) return null;

  return (
    <div className="live-class-panel">
      {live && (
        <div className="live-now-card">
          <span className="live-now-badge">● Live Now</span>
          <h4 className="live-now-title">{live.title}</h4>
          <p className="live-now-meta">
            by {live.teacherName} · {live.subjectName}
          </p>
          <a
            href={live.meetLink}
            target="_blank"
            rel="noreferrer"
            className="live-now-join-btn"
          >
            Join class
          </a>
        </div>
      )}

      {upcoming.length > 0 && (
        <>
          <div className="side-panel-head live-upcoming-head">
            <h3 className="side-panel-heading">
              {live ? "Up next" : "Live Classes"}
            </h3>
          </div>
          <ul className="live-upcoming-list">
            {upcoming.map((lc) => (
              <li key={lc.id} className="live-upcoming-row">
                <span className="live-upcoming-title">{lc.title}</span>
                <span className="live-upcoming-time">
                  {formatWhen(lc.startTime)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
