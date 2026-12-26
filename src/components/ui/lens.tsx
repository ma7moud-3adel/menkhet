"use client";

// Magnifier based on Magic UI "Lens" (magicui.design), trimmed to pointer use and lazy motion.
import { AnimatePresence, useMotionTemplate, useMotionValue } from "framer-motion";
import * as m from "framer-motion/m";
import { useState, type PointerEvent, type ReactNode } from "react";

type Props = { children: ReactNode; zoom?: number; size?: number };

export function Lens({ children, zoom = 1.8, size = 210 }: Props) {
  const [active, setActive] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const maskImage = useMotionTemplate`radial-gradient(circle ${size / 2}px at ${x}px ${y}px, black 99%, transparent 100%)`;
  const transformOrigin = useMotionTemplate`${x}px ${y}px`;

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - box.left);
    y.set(event.clientY - box.top);
    setActive(true);
  }

  return (
    <div className="relative overflow-hidden" onPointerMove={follow} onPointerLeave={() => setActive(false)}>
      {children}
      <AnimatePresence>
        {active && (
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ maskImage, WebkitMaskImage: maskImage }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <m.div className="absolute inset-0" style={{ scale: zoom, transformOrigin }}>
              {children}
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
