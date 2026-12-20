import ReactQuill, { Quill } from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import QuillTableBetter from "quill-table-better";
import "quill-table-better/dist/quill-table-better.css";
import katex from "katex";
import "katex/dist/katex.min.css";

// Quill's formula (ƒ) toolbar button renders with KaTeX, but only looks
// for it on window — it doesn't accept it as an import/module option.
(window as any).katex = katex;

// Quill's own built-in "table" is just a bare per-row line attribute with
// no real cell/column structure or editing UI, so a pasted table rendered
// but couldn't be edited afterwards. table-better replaces it with an
// actual table blot plus a toolbar button, resize handles, and a proper
// paste handler — `true` silences the warning about overwriting the
// built-in "table" format it's replacing.
Quill.register({ "modules/table-better": QuillTableBetter }, true);

const toolbarOptions = [
  [{ header: [1, 2, 3, false] }],
  [{ size: ["small", false, "large", "huge"] }],
  ["bold", "italic", "underline", "strike"],
  [{ color: [] }, { background: [] }],
  [{ list: "ordered" }, { list: "bullet" }],
  [{ indent: "-1" }, { indent: "+1" }],
  [{ align: [] }],
  ["blockquote", "code-block"],
  ["link", "image", "video", "formula"],
  ["table-better"],
  ["clean"],
];

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder,
}: RichTextEditorProps) {
  return (
    <ReactQuill
      theme="snow"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      modules={{
        toolbar: toolbarOptions,
        table: false,
        "table-better": {
          language: "en_US",
          menus: ["column", "row", "merge", "table", "cell", "wrap", "delete"],
          toolbarTable: true,
        },
        keyboard: {
          bindings: QuillTableBetter.keyboardBindings,
        },
      }}
    />
  );
}
