import type { ContentTab } from "../contentTabs";

// What the middle column of the dashboard is currently showing.
// Left (chapters) and right (progress/assignments/notices) stay put —
// clicking things in either column just swaps this out.
export type MiddleView =
  // `tab` is only set when navigation should also force a specific
  // content tab open (e.g. jumping to a search result) — normal chapter
  // navigation leaves it unset and ContentPanel falls back to "content".
  | { kind: "chapter"; chapterId: string; tab?: ContentTab }
  | { kind: "progress" }
  | { kind: "assignment"; assignmentId: string }
  | { kind: "assignments-all" }
  | { kind: "notice"; noticeId: string }
  | { kind: "notices-all" };
