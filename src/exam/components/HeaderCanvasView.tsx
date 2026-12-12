import type { CSSProperties } from "react";
import type { ExamHeaderField } from "../types";

interface Props {
  fields: ExamHeaderField[];
  width?: number | string;
  height?: number | string;
  className?: string;
}

const justifyForAlign = (align: ExamHeaderField["textAlign"] | undefined) =>
  align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";

// Read-only render of a header layout — used in the paper builder's live
// preview and the print-accurate A4 view. Never editable, so it has none
// of the drag/select machinery the template builder's canvas needs.
export default function HeaderCanvasView({
  fields,
  width = "100%",
  height = 200,
  className = "",
}: Props) {
  const style: CSSProperties = { width, height };

  return (
    <div className={`exam-header-canvas-view ${className}`} style={style}>
      {fields.map((field) => (
        <div
          key={field.fieldId}
          className="exam-header-canvas-field"
          style={{
            left: `${field.x}%`,
            top: `${field.y}%`,
            width: `${field.width}%`,
            height: `${field.height}%`,
            justifyContent: justifyForAlign(field.textAlign),
          }}
        >
          {field.type === "logo" || field.type === "image" ? (
            field.value && <img src={field.value} alt={field.label} />
          ) : (
            <span
              style={{
                fontSize: field.fontSize,
                textAlign: field.textAlign ?? "center",
                width: "100%",
              }}
            >
              {field.value || field.label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
