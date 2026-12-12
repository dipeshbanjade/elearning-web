import type { LiveClassItem } from "../types";
import { VideoCameraIcon } from "../../component/icons";

interface Props {
  liveClasses: LiveClassItem[];
}

export default function LiveClassPanel({ liveClasses }: Props) {
  return (
    <div className="live-class-panel">
      <div className="side-panel-head">
        <h3 className="side-panel-heading">Live Classes</h3>
      </div>

      {liveClasses.length === 0 ? (
        <p className="side-panel-empty">No upcoming live classes.</p>
      ) : (
        <ul className="notice-list">
          {liveClasses.map((lc) => (
            <li key={lc.id}>
              <div className="live-class-item">
                <VideoCameraIcon className="live-class-icon" />
                <div className="live-class-info">
                  <span className="notice-title">{lc.title}</span>
                  <div className="notice-bottom">
                    <span>
                      {lc.subjectName} · {lc.teacherName}
                    </span>
                  </div>
                  {lc.status === "live" ? (
                    <a
                      href={lc.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="live-now-pill"
                    >
                      ● LIVE — Join
                    </a>
                  ) : (
                    <span className="upcoming-pill">
                      {new Date(lc.startTime).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
