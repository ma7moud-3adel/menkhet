"use client";

import * as m from "framer-motion/m";

/** A gold running stitch that sews itself across, right to left, when it comes into view. */
export function Stitch({ className = "" }: { className?: string }) {
  return (
    // The outer box is what gets observed: a fully clipped element never counts as visible.
    <m.div aria-hidden="true" className={className} initial="loose" whileInView="sewn" viewport={{ once: true }}>
      <m.div
        className="stitch-x"
        variants={{ loose: { clipPath: "inset(0 0 0 100%)" }, sewn: { clipPath: "inset(0 0 0 0%)" } }}
        transition={{ duration: 1.4, ease: [0.22, 0.8, 0.3, 1] }}
      />
    </m.div>
  );
}
