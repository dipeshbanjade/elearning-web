import Select, { components, type StylesConfig, type SingleValueProps } from "react-select";
import {
  BarChart3,
  BookOpen,
  Dna,
  Globe,
  Laptop,
  Palette,
  Ruler,
  TestTube,
} from "lucide-react";
import type { SubjectListItem } from "../types";

interface Option {
  value: string;
  label: string;
}

interface Props {
  subjectList: SubjectListItem[];
  selectedSubjectId: string | null;
  chapterCount: number;
  onChange: (subjectId: string) => void;
}

// Cheap per-subject icon so the card has something to anchor on, picked
// deterministically from the subject name's hash instead of pulling in
// per-subject metadata just for this.
const SUBJECT_ICONS = [Laptop, BookOpen, TestTube, Ruler, Globe, BarChart3, Palette, Dna];
const iconForSubject = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return SUBJECT_ICONS[Math.abs(hash) % SUBJECT_ICONS.length];
};

const selectStyles: StylesConfig<Option, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 58,
    borderRadius: 12,
    borderColor: state.isFocused ? "#4F46E5" : "#E2E8F0",
    boxShadow: state.isFocused ? "0 0 0 3px #EEF2FF" : "none",
    padding: "2px 4px",
    "&:hover": { borderColor: "#4F46E5" },
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#4F46E5"
      : state.isFocused
        ? "#EEF2FF"
        : "#fff",
    color: state.isSelected ? "#fff" : "#1E293B",
    fontWeight: state.isSelected ? 700 : 500,
    cursor: "pointer",
  }),
  singleValue: (base) => ({ ...base, width: "100%" }),
  menu: (base) => ({ ...base, borderRadius: 12, overflow: "hidden", zIndex: 50 }),
};

function SingleValue({ data, chapterCount, ...rest }: SingleValueProps<Option, false> & { chapterCount: number }) {
  const Icon = iconForSubject(data.label);
  return (
    <components.SingleValue data={data} {...rest}>
      <span className="subject-value">
        <span className="subject-value-icon">
          <Icon size={18} />
        </span>
        <span className="subject-value-text">
          <span className="subject-value-name">{data.label}</span>
          <span className="subject-value-sub">
            {chapterCount} {chapterCount === 1 ? "chapter" : "chapters"}
          </span>
        </span>
      </span>
    </components.SingleValue>
  );
}

export default function SubjectSwitcher({
  subjectList,
  selectedSubjectId,
  chapterCount,
  onChange,
}: Props) {
  const options: Option[] = subjectList.map((s) => ({
    value: s.id,
    label: s.name,
  }));

  const currentOption = options.find((o) => o.value === selectedSubjectId) ?? null;

  return (
    <div className="subject-switcher-card">
      <span className="subject-eyebrow">Subject</span>
      <Select<Option, false>
        classNamePrefix="subject-select"
        styles={selectStyles}
        options={options}
        value={currentOption}
        isSearchable={false}
        onChange={(opt) => opt && onChange(opt.value)}
        components={{
          SingleValue: (props) => <SingleValue {...props} chapterCount={chapterCount} />,
        }}
      />
    </div>
  );
}
