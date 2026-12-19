import { useCallback, useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  ImageIcon,
  Pencil,
  Type,
  type LucideIcon,
} from "lucide-react";
import templateApi from "../api/templateApi";
import type { ExamFieldType, ExamHeaderField, ExamSection } from "../types";
import { getErrorMessage } from "../../helper/helper";
import { useToast } from "../../component/Toast";
import Loading from "../../helper/Loading";

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 260;

interface FieldTypeMeta {
  type: ExamFieldType;
  label: string;
  icon: LucideIcon;
  defaultValue: string;
  width: number;
  height: number;
  fontSize: number;
}

const FIELD_TYPES: FieldTypeMeta[] = [
  { type: "logo", label: "Logo", icon: Building2, defaultValue: "", width: 14, height: 30, fontSize: 14 },
  { type: "image", label: "Image", icon: ImageIcon, defaultValue: "", width: 14, height: 30, fontSize: 14 },
  { type: "title", label: "Title", icon: Type, defaultValue: "Exam Title", width: 44, height: 16, fontSize: 22 },
  { type: "fm", label: "Full Marks", icon: FileText, defaultValue: "Full Marks: 100", width: 24, height: 10, fontSize: 14 },
  { type: "pm", label: "Pass Marks", icon: CheckCircle2, defaultValue: "Pass Marks: 40", width: 24, height: 10, fontSize: 14 },
  { type: "time", label: "Time", icon: Clock, defaultValue: "Time: 3 hrs", width: 24, height: 10, fontSize: 14 },
  { type: "subject", label: "Subject", icon: BookOpen, defaultValue: "Subject: —", width: 28, height: 10, fontSize: 14 },
  { type: "text", label: "Text", icon: Pencil, defaultValue: "Text", width: 20, height: 10, fontSize: 14 },
];

const ALIGN_OPTIONS: { value: "left" | "center" | "right"; label: string }[] = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const justifyForAlign = (align: ExamHeaderField["textAlign"] | undefined) =>
  align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";

const genId = (prefix: string) =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const createField = (
  meta: FieldTypeMeta,
  xPct: number,
  yPct: number,
): ExamHeaderField => ({
  fieldId: genId("field"),
  type: meta.type,
  label: meta.label,
  value: meta.defaultValue,
  x: clamp(xPct - meta.width / 2, 0, 100 - meta.width),
  y: clamp(yPct - meta.height / 2, 0, 100 - meta.height),
  width: meta.width,
  height: meta.height,
  fontSize: meta.fontSize,
  textAlign: "center",
});

const createSection = (): ExamSection => ({
  sectionId: genId("section"),
  title: "New Section",
  numQuestions: 1,
  marksPerQuestion: 1,
});

export default function ExamTemplateBuilder() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith("/teacher")
    ? "/teacher"
    : "/admin";
  const { showToast } = useToast();
  const canvasRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [fields, setFields] = useState<ExamHeaderField[]>([]);
  const [sections, setSections] = useState<ExamSection[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const loadTemplate = useCallback(async () => {
    if (isNew || !id) return;
    try {
      setLoading(true);
      const res = await templateApi.fetchTemplateById(id);
      if (res?.data) {
        setName(res.data.name);
        setFields(res.data.fields ?? []);
        setSections(res.data.sections ?? []);
      }
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not load template."), "error");
    } finally {
      setLoading(false);
    }
  }, [id, isNew, showToast]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!ignore) await loadTemplate();
    })();
    return () => {
      ignore = true;
    };
  }, [loadTemplate]);

  const pointToPercent = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { xPct: 0, yPct: 0 };
    return {
      xPct: ((clientX - rect.left) / rect.width) * 100,
      yPct: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const handlePaletteDragStart = (
    e: DragEvent<HTMLButtonElement>,
    type: ExamFieldType,
  ) => {
    e.dataTransfer.setData("application/x-field-type", type);
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleFieldDragStart = (
    e: DragEvent<HTMLDivElement>,
    fieldId: string,
  ) => {
    e.dataTransfer.setData("application/x-field-id", fieldId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleCanvasDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const { xPct, yPct } = pointToPercent(e.clientX, e.clientY);

    const newType = e.dataTransfer.getData(
      "application/x-field-type",
    ) as ExamFieldType;
    const movedFieldId = e.dataTransfer.getData("application/x-field-id");

    if (newType) {
      const meta = FIELD_TYPES.find((f) => f.type === newType);
      if (!meta) return;
      const field = createField(meta, xPct, yPct);
      setFields((prev) => [...prev, field]);
      setSelectedFieldId(field.fieldId);
      return;
    }

    if (movedFieldId) {
      setFields((prev) =>
        prev.map((field) =>
          field.fieldId === movedFieldId
            ? {
                ...field,
                x: clamp(xPct - field.width / 2, 0, 100 - field.width),
                y: clamp(yPct - field.height / 2, 0, 100 - field.height),
              }
            : field,
        ),
      );
    }
  };

  const updateSelectedField = (patch: Partial<ExamHeaderField>) => {
    if (!selectedFieldId) return;
    setFields((prev) =>
      prev.map((field) =>
        field.fieldId === selectedFieldId ? { ...field, ...patch } : field,
      ),
    );
  };

  const removeField = (fieldId: string) => {
    setFields((prev) => prev.filter((field) => field.fieldId !== fieldId));
    if (selectedFieldId === fieldId) setSelectedFieldId(null);
  };

  const handleImageFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      showToast("Image is too large — please use one under 2MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateSelectedField({ value: String(reader.result ?? "") });
    };
    reader.readAsDataURL(file);
  };

  const addSection = () => setSections((prev) => [...prev, createSection()]);

  const updateSection = (sectionId: string, patch: Partial<ExamSection>) => {
    setSections((prev) =>
      prev.map((section) =>
        section.sectionId === sectionId ? { ...section, ...patch } : section,
      ),
    );
  };

  const removeSection = (sectionId: string) => {
    setSections((prev) =>
      prev.filter((section) => section.sectionId !== sectionId),
    );
  };

  const totalMarks = sections.reduce(
    (sum, section) => sum + section.numQuestions * section.marksPerQuestion,
    0,
  );
  const totalQuestions = sections.reduce(
    (sum, section) => sum + section.numQuestions,
    0,
  );

  const handleSave = async () => {
    if (!name.trim()) {
      showToast("Please name this template.", "error");
      return;
    }
    try {
      setSaving(true);
      if (isNew) {
        const res = await templateApi.createTemplate({ name, fields, sections });
        showToast("Template created successfully.");
        if (res?.data?.id) {
          navigate(`${basePath}/exam/templates/${res.data.id}/edit`, {
            replace: true,
          });
        }
      } else if (id) {
        await templateApi.updateTemplate(id, { name, fields, sections });
        showToast("Template saved successfully.");
      }
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not save template."), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  const selectedField = fields.find((f) => f.fieldId === selectedFieldId);
  const isImageField =
    selectedField?.type === "logo" || selectedField?.type === "image";

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-1">
        <h1 className="page-title mb-0">
          {isNew ? "New Exam Template" : "Edit Exam Template"}
        </h1>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => navigate(`${basePath}/exam/templates`)}
        >
          ‹ Back to templates
        </button>
      </div>
      <p className="text-muted mb-3">
        Drag a field from the toolbar onto the header, then drag it around to
        position it. Click a field to edit its text or image. Add sections
        below for the paper body (e.g. MCQ, Short Questions).
      </p>

      <div className="mb-3" style={{ maxWidth: 400 }}>
        <label className="form-label">Template name</label>
        <input
          type="text"
          className="form-control"
          placeholder="e.g. Final Term Exam Header"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <h2 className="sa-section-title">Header</h2>

      <div className="exam-builder-palette">
        {FIELD_TYPES.map((meta) => (
          <button
            key={meta.type}
            type="button"
            className="exam-palette-btn"
            draggable
            onDragStart={(e) => handlePaletteDragStart(e, meta.type)}
            title={`Drag onto the header to add ${meta.label}`}
          >
            <span aria-hidden="true">
              <meta.icon size={14} />
            </span>{" "}
            {meta.label}
          </button>
        ))}
      </div>

      <div className="exam-builder-layout">
        <div
          ref={canvasRef}
          className={`exam-builder-canvas ${dragOver ? "drag-over" : ""}`}
          style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleCanvasDrop}
          onClick={() => setSelectedFieldId(null)}
        >
          {fields.length === 0 && (
            <div className="exam-canvas-hint">
              Drag fields here from the toolbar above
            </div>
          )}

          {fields.map((field) => (
            <div
              key={field.fieldId}
              className={`exam-field-box ${selectedFieldId === field.fieldId ? "selected" : ""}`}
              style={{
                left: `${field.x}%`,
                top: `${field.y}%`,
                width: `${field.width}%`,
                height: `${field.height}%`,
                justifyContent: justifyForAlign(field.textAlign),
              }}
              draggable
              onDragStart={(e) => {
                e.stopPropagation();
                handleFieldDragStart(e, field.fieldId);
              }}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFieldId(field.fieldId);
              }}
            >
              {field.type === "logo" || field.type === "image" ? (
                field.value ? (
                  <img src={field.value} alt={field.label} />
                ) : (
                  <span className="exam-field-placeholder">
                    {field.label}
                  </span>
                )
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

              {selectedFieldId === field.fieldId && (
                <button
                  type="button"
                  className="exam-field-remove"
                  aria-label={`Remove ${field.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeField(field.fieldId);
                  }}
                >
                  &times;
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="exam-builder-panel">
          {!selectedField ? (
            <p className="text-muted small">
              Select a field on the header to edit it.
            </p>
          ) : (
            <>
              <h3 className="exam-panel-heading">{selectedField.label}</h3>

              {isImageField ? (
                <>
                  <div className="mb-2">
                    <label className="form-label">Upload image</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control form-control-sm"
                      onChange={(e) => handleImageFile(e.target.files?.[0])}
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">or paste image URL</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={selectedField.value}
                      onChange={(e) =>
                        updateSelectedField({ value: e.target.value })
                      }
                      placeholder="https://..."
                    />
                  </div>
                  {selectedField.value && (
                    <img
                      src={selectedField.value}
                      alt={selectedField.label}
                      className="exam-panel-preview"
                    />
                  )}
                </>
              ) : (
                <>
                  <div className="mb-2">
                    <label className="form-label">Text</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      value={selectedField.value}
                      onChange={(e) =>
                        updateSelectedField({ value: e.target.value })
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Font size</label>
                    <input
                      type="number"
                      min={8}
                      max={48}
                      className="form-control form-control-sm"
                      value={selectedField.fontSize}
                      onChange={(e) =>
                        updateSelectedField({
                          fontSize: Number(e.target.value) || 14,
                        })
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label">Text alignment</label>
                    <div className="exam-align-group">
                      {ALIGN_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          className={`exam-align-btn ${
                            (selectedField.textAlign ?? "center") ===
                            option.value
                              ? "active"
                              : ""
                          }`}
                          onClick={() =>
                            updateSelectedField({ textAlign: option.value })
                          }
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="row g-2 mb-2">
                <div className="col-6">
                  <label className="form-label">Width %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    className="form-control form-control-sm"
                    value={Math.round(selectedField.width)}
                    onChange={(e) =>
                      updateSelectedField({
                        width: clamp(
                          Number(e.target.value) || 5,
                          5,
                          100 - selectedField.x,
                        ),
                      })
                    }
                  />
                </div>
                <div className="col-6">
                  <label className="form-label">Height %</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    className="form-control form-control-sm"
                    value={Math.round(selectedField.height)}
                    onChange={(e) =>
                      updateSelectedField({
                        height: clamp(
                          Number(e.target.value) || 5,
                          5,
                          100 - selectedField.y,
                        ),
                      })
                    }
                  />
                </div>
              </div>

              <button
                type="button"
                className="btn btn-sm btn-outline-danger w-100"
                onClick={() => removeField(selectedField.fieldId)}
              >
                Remove field
              </button>
            </>
          )}
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between mt-4 mb-2">
        <h2 className="sa-section-title mb-0">Question Sections</h2>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={addSection}
        >
          + Add Section
        </button>
      </div>
      <p className="text-muted small mb-2">
        Define the paper body — e.g. "MCQ" with 9 questions × 1 mark,
        "Short Questions" with 5 × 5, "Long Questions" with 2 × 8.
      </p>

      {sections.length === 0 ? (
        <p className="text-muted">No sections yet — add one above.</p>
      ) : (
        <div className="exam-section-list">
          {sections.map((section, index) => (
            <div key={section.sectionId} className="exam-section-row">
              <div className="exam-section-index">{index + 1}</div>
              <div className="exam-section-fields">
                <div className="mb-0">
                  <label className="form-label">Section title</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={section.title}
                    onChange={(e) =>
                      updateSection(section.sectionId, {
                        title: e.target.value,
                      })
                    }
                    placeholder="e.g. MCQ"
                  />
                </div>
                <div className="mb-0">
                  <label className="form-label">No. of questions</label>
                  <input
                    type="number"
                    min={1}
                    className="form-control form-control-sm"
                    value={section.numQuestions}
                    onChange={(e) =>
                      updateSection(section.sectionId, {
                        numQuestions: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                  />
                </div>
                <div className="mb-0">
                  <label className="form-label">Marks per question</label>
                  <input
                    type="number"
                    min={0}
                    className="form-control form-control-sm"
                    value={section.marksPerQuestion}
                    onChange={(e) =>
                      updateSection(section.sectionId, {
                        marksPerQuestion: Math.max(
                          0,
                          Number(e.target.value) || 0,
                        ),
                      })
                    }
                  />
                </div>
                <div className="exam-section-total">
                  {section.numQuestions} × {section.marksPerQuestion} ={" "}
                  <strong>
                    {section.numQuestions * section.marksPerQuestion}
                  </strong>
                </div>
              </div>
              <button
                type="button"
                className="exam-section-remove"
                aria-label={`Remove ${section.title}`}
                title="Remove section"
                onClick={() => removeSection(section.sectionId)}
              >
                &times;
              </button>
            </div>
          ))}

          <div className="exam-section-summary">
            Total: {totalQuestions} question{totalQuestions === 1 ? "" : "s"}{" "}
            · <strong>{totalMarks} marks</strong>
          </div>
        </div>
      )}

      <button
        type="button"
        className="btn btn-success mt-3"
        onClick={handleSave}
        disabled={saving}
      >
        {saving ? "Saving…" : isNew ? "Create Template" : "Save Template"}
      </button>
    </div>
  );
}
