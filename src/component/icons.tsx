import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

// Every icon in the app lives here as a small named component so call
// sites import what they need instead of inlining raw <svg> markup.
// Sizing/color come from the caller's CSS (e.g. `.some-button svg { ... }`)
// — these just supply the viewBox and path data.

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function MinimizeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function MaximizeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect x="5" y="5" width="14" height="14" rx="1.5" />
    </svg>
  );
}

export function RestoreIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect x="7" y="3" width="14" height="14" rx="1.5" />
      <rect x="3" y="7" width="14" height="14" rx="1.5" />
    </svg>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Zm9.5 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    </svg>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="m4 16.5-.8 4.3 4.3-.8L19.8 7.7a2 2 0 0 0 0-2.8l-.7-.7a2 2 0 0 0-2.8 0L4 16.5Zm9.8-10.4 4.1 4.1M4 20l3.5-.7" />
    </svg>
  );
}

export function VideoCameraIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect x="2" y="6" width="13" height="12" rx="2" />
      <path d="M15 10.4 20.2 7.3a1 1 0 0 1 1.5.86v7.68a1 1 0 0 1-1.5.86L15 13.6Z" />
    </svg>
  );
}
