import { useEffect, useState } from "react";
import type { RightPanelProps } from "../propsInterface/Interface";
import { CloseIcon, MaximizeIcon, MinimizeIcon, RestoreIcon } from "./icons";

export default function RightPanel({
  isOpen,
  onClose,
  title,
  width = 600,
  children,
}: RightPanelProps) {
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);

  // Always reopen full-size — a stale minimized/maximized state from the
  // last time this panel was used would otherwise carry over silently.
  useEffect(() => {
    if (!isOpen) {
      setMinimized(false);
      setMaximized(false);
    }
  }, [isOpen]);

  const toggleMinimize = () => {
    setMinimized((prev) => !prev);
    setMaximized(false);
  };

  const toggleMaximize = () => {
    setMaximized((prev) => !prev);
    setMinimized(false);
  };

  const drawerClass = [
    "right-panel-drawer",
    isOpen ? "open" : "",
    minimized ? "minimized" : "",
    maximized ? "maximized" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <div
        className={`right-panel-backdrop ${isOpen && !minimized ? "open" : ""}`}
        onClick={onClose}
      />
      <div
        className={drawerClass}
        style={minimized ? undefined : { width }}
      >
        <div
          className="right-panel-head"
          onClick={minimized ? toggleMinimize : undefined}
          onKeyDown={
            minimized
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleMinimize();
                  }
                }
              : undefined
          }
          role={minimized ? "button" : undefined}
          tabIndex={minimized ? 0 : undefined}
        >
          {title && <h2 className="right-panel-title">{title}</h2>}
          <div className="right-panel-controls">
            <button
              type="button"
              className="right-panel-icon-btn"
              onClick={(e) => {
                e.stopPropagation();
                toggleMinimize();
              }}
              aria-label={minimized ? "Restore" : "Minimize"}
              title={minimized ? "Restore" : "Minimize"}
            >
              <MinimizeIcon />
            </button>
            <button
              type="button"
              className="right-panel-icon-btn"
              onClick={(e) => {
                e.stopPropagation();
                toggleMaximize();
              }}
              aria-label={maximized ? "Restore" : "Maximize"}
              title={maximized ? "Restore" : "Maximize"}
            >
              {maximized ? <RestoreIcon /> : <MaximizeIcon />}
            </button>
            <button
              type="button"
              className="right-panel-icon-btn"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close"
              title="Close"
            >
              <CloseIcon />
            </button>
          </div>
        </div>
        <div className="right-panel-body">{children}</div>
      </div>
    </>
  );
}
