import type { SidebarAssignment } from "../types";

const PREVIEW_LIMIT = 3;

interface Props {
  assignments: SidebarAssignment[];
  onSelect: (assignmentId: string) => void;
  onViewAll: () => void;
}

function dueBadge(deadline?: string): { label: string; cls: string } | null {
  if (!deadline) return null;
  const due = new Date(deadline);
  const now = new Date();
  const diffDays = Math.ceil(
    (due.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0)) / 86400000,
  );

  if (diffDays < 0) return { label: "Overdue", cls: "overdue" };
  if (diffDays === 0) return { label: "Due today", cls: "today" };
  if (diffDays === 1) return { label: "1 day", cls: "soon" };
  return { label: `${diffDays} days`, cls: diffDays <= 3 ? "soon" : "later" };
}

export default function AssignmentPanel({ assignments, onSelect, onViewAll }: Props) {
  const preview = assignments.slice(0, PREVIEW_LIMIT);

  return (
    <div className="assignment-panel">
      <div className="side-panel-head">
        <h3 className="side-panel-heading">Assignments</h3>
        {assignments.length > 0 && (
          <button className="view-all-btn" onClick={onViewAll}>
            View all ({assignments.length})
          </button>
        )}
      </div>

      {assignments.length === 0 ? (
        <p className="side-panel-empty">No upcoming assignments.</p>
      ) : (
        <ul className="assignment-list">
          {preview.map((a) => {
            const badge = dueBadge(a.deadline);
            return (
              <li key={a.id}>
                <button className="assignment-item" onClick={() => onSelect(a.id)}>
                  <div className="assignment-item-top">
                    <span className="assignment-title">{a.title}</span>
                    {badge && (
                      <span className={`assignment-due-badge ${badge.cls}`}>
                        {badge.label}
                      </span>
                    )}
                  </div>
                  <p className="assignment-chapter">{a.chapterTitle}</p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
