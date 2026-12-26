"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowIcon } from "./icons";

type Props = {
  label: string;
  /** Heading and links shown on the row above the slides. */
  header: ReactNode;
  /** The slides, as <li> elements. */
  children: ReactNode;
};

const arrow = "grid size-12 place-items-center rounded-full border border-caramel/50 bg-paper text-bark transition-colors hover:bg-linen aria-disabled:opacity-40 aria-disabled:hover:bg-paper";

/** A row you can swipe, scroll or step through with the arrows. The page itself never moves. */
export function Carousel({ label, header, children }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const measure = () => {
      // Right-to-left rows count scrollLeft from 0 down into negative numbers.
      const position = Math.abs(element.scrollLeft);
      const start = position < 8;
      const end = position + element.clientWidth > element.scrollWidth - 8;
      setEdges((old) => (old.start === start && old.end === end ? old : { start, end }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", measure);
    };
  }, []);

  const move = (direction: 1 | -1) => track.current?.scrollBy({ left: -direction * track.current.clientWidth * 0.8 });

  return (
    <div>
      <div className="flex items-end justify-between gap-6">
        <div className="min-w-0">{header}</div>
        <div className={`hidden shrink-0 gap-2 pb-1 sm:flex ${edges.start && edges.end ? "sm:invisible" : ""}`}>
          <button type="button" className={arrow} aria-disabled={edges.start} onClick={() => move(-1)} aria-label={`السابق في ${label}`}><ArrowIcon className="rotate-180" /></button>
          <button type="button" className={arrow} aria-disabled={edges.end} onClick={() => move(1)} aria-label={`التالي في ${label}`}><ArrowIcon /></button>
        </div>
      </div>
      <div ref={track} role="region" aria-label={label} tabIndex={0} className="scroll-x -mx-5 mt-6 -mb-4 snap-x scroll-px-5 scroll-smooth px-5 pb-10">
        <ul className="flex w-max gap-4 lg:gap-6">{children}</ul>
      </div>
    </div>
  );
}
