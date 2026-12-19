import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import * as XLSX from "xlsx";
import teacherRoute, { type ChapterDetail } from "../teacherRoute";
import RightPanel from "../../../component/rightPanel";
import { useToast } from "../../../component/Toast";
import { getErrorMessage } from "../../../helper/helper";

const TEMPLATE_HEADERS = [
  "Question",
  "Option A",
  "Option B",
  "Option C",
  "Option D",
  "Answer",
] as const;

interface ParsedRow {
  rowNum: number;
  question: string;
  options: string[];
  answer: string;
  error: string;
}

const parseRows = (rows: Record<string, unknown>[]): ParsedRow[] =>
  rows.map((row, i) => {
    const get = (key: string) => String(row[key] ?? "").trim();
    const question = get("Question");
    const options = ["A", "B", "C", "D"].map((letter) =>
      get(`Option ${letter}`),
    );
    const answer = get("Answer").toUpperCase();

    let error = "";
    if (!question) error = "Question is empty";
    else if (options.some((o) => !o)) error = "All 4 options are required";
    else if (!["A", "B", "C", "D"].includes(answer))
      error = "Answer must be A, B, C or D";

    return { rowNum: i + 2, question, options, answer, error };
  });

export default function BulkImportPractice({
  chapterId,
  onImported,
}: {
  chapterId: string;
  onImported: (chapter: ChapterDetail) => void;
}) {
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setRows([]);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const close = () => {
    setIsOpen(false);
    reset();
  };

  const downloadTemplate = () => {
    const sheet = XLSX.utils.aoa_to_sheet([
      [...TEMPLATE_HEADERS],
      [
        "What does CPU stand for?",
        "Central Processing Unit",
        "Computer Processing User",
        "Central Program Unit",
        "Control Processing Unit",
        "A",
      ],
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Questions");
    XLSX.writeFile(workbook, "practice-questions-template.xlsx");
  };

  const handleFile = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(
          sheet,
          { defval: "" },
        );
        setRows(parseRows(json));
      } catch (error) {
        console.error(error);
        showToast(
          "Could not read that file — make sure it's an .xlsx, .xls or .csv saved from the template.",
          "error",
        );
        reset();
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const removeRow = (rowNum: number) => {
    setRows((prev) => prev.filter((r) => r.rowNum !== rowNum));
  };

  const validRows = rows.filter((r) => !r.error);

  const handleImport = async () => {
    if (validRows.length === 0) return;
    try {
      setImporting(true);
      const res = await teacherRoute.bulkAddChapterPractice(
        chapterId,
        validRows.map((r) => ({
          question: r.question,
          option: r.options,
          answer: r.answer,
        })),
      );
      onImported(res.data);
      showToast(`Imported ${validRows.length} question(s) successfully.`);
      close();
    } catch (error) {
      console.error(error);
      showToast(getErrorMessage(error, "Could not import questions."), "error");
    } finally {
      setImporting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-outline-primary btn-sm me-2"
        onClick={() => setIsOpen(true)}
      >
        <Upload size={14} /> Bulk Import
      </button>

      <RightPanel isOpen={isOpen} onClose={close} title="Bulk import questions">
        <div className="mb-3">
          <p className="text-muted">
            Plain text only — no LaTeX/formulas in a bulk-imported row. Add
            formulas afterwards by editing the question individually.
          </p>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={downloadTemplate}
          >
            <Download size={14} /> Download template (.xlsx)
          </button>
        </div>

        <div className="mb-3">
          <label className="form-label">Upload filled-in template</label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="form-control"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          {fileName && <div className="form-text">{fileName}</div>}
        </div>

        {rows.length > 0 && (
          <>
            <div className="table-responsive mb-3">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Question</th>
                    <th>Answer</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.rowNum} className={row.error ? "table-danger" : ""}>
                      <td>{row.rowNum}</td>
                      <td>{row.question || "—"}</td>
                      <td>{row.answer || "—"}</td>
                      <td>
                        {row.error ? (
                          <span className="text-danger">{row.error}</span>
                        ) : (
                          <span className="text-success">Ready</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => removeRow(row.rowNum)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-muted">
              {validRows.length} of {rows.length} row(s) ready to import.
              {rows.length - validRows.length > 0 &&
                " Rows with errors are skipped — fix them in the file and re-upload, or remove them above."}
            </p>

            <button
              type="button"
              className="btn btn-success w-100"
              disabled={validRows.length === 0 || importing}
              onClick={handleImport}
            >
              {importing
                ? "Importing..."
                : `Import ${validRows.length} question(s)`}
            </button>
          </>
        )}
      </RightPanel>
    </>
  );
}
