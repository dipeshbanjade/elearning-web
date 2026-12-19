import { useEffect, useRef, useState } from "react";

// Drives a horizontally-scrollable strip with carousel-style arrow
// buttons: tracks whether there's more content to either side so the
// caller only renders the arrow that's actually usable, and exposes a
// smooth-scroll step for clicking them. Shared by ContentTabs and the
// video playlist.
export function useHorizontalScroll<T extends HTMLElement>(step = 160) {
  const ref = useRef<T>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const updateArrows = () => {
      setCanScrollLeft(el.scrollLeft > 2);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    };

    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", updateArrows);
      observer.disconnect();
    };
  }, []);

  const scrollByStep = (direction: 1 | -1) => {
    ref.current?.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return { ref, canScrollLeft, canScrollRight, scrollByStep };
}
