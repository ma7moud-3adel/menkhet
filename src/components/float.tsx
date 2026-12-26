"use client";

import * as m from "framer-motion/m";
import type { ReactNode } from "react";

type Props = { children: ReactNode; className?: string; /** Resting tilt in degrees. */ tilt?: number; seconds?: number; rise?: number };

/** Drifts gently while it is on screen, and rests when it is not or when motion is turned off. */
export function Float({ children, className = "", tilt = 0, seconds = 7, rise = 9 }: Props) {
  return (
    <m.div
      className={className}
      initial={{ y: 0, rotate: tilt }}
      animate={{ y: 0, rotate: tilt }}
      whileInView={{ y: [0, -rise, 0], rotate: [tilt, tilt + 2.5, tilt], transition: { duration: seconds, repeat: Infinity, ease: "easeInOut" } }}
    >
      {children}
    </m.div>
  );
}
