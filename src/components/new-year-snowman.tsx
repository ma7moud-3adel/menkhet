"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { asset } from "@/lib/urls";
import styles from "./new-year-snowman.module.css";

/** The still picture. All positions below are pixels of it. */
const WIDTH = 440;
const HEIGHT = 566;
const SHEET = { file: "/images/seasonal/snowman-parts.webp", width: 460, height: 918 };
/** Each part of him: where it goes, its size, and where it is in the sheet. */
const PARTS = {
  head: [114, 110, 213, 183, 0, 594],
  face: [116, 138, 205, 134, 215, 594],
  eyeA: [165, 179, 36, 35, 0, 883],
  eyeB: [251, 161, 36, 36, 422, 779],
  hat: [84, -3, 252, 257, 0, 335],
  body: [71, 236, 307, 333, 0, 0],
  left: [-3, 306, 127, 88, 169, 779],
  upper: [333, 281, 75, 70, 298, 779],
  fore: [380, 208, 63, 97, 104, 779],
  ball: [271, 447, 102, 102, 0, 779],
  crumb: [300, 473, 45, 45, 375, 779],
} as const;

/** Bits of snow that join the ball: how far to the side they start, their size and when they fall. */
const FALLING = [[-26, 0.34, 0.5], [30, 0.42, 0.9], [-8, 0.3, 1.25], [44, 0.36, 1.6], [12, 0.46, 1.95], [-30, 0.38, 2.25]] as const;
/** Pieces it breaks into: where in the ball they start, how far to the side they roll, and their size. */
const PIECES = [[-14, -18, -44, 0.7], [12, -22, 34, 0.85], [-22, 2, -58, 0.55], [2, -6, -12, 1.15], [22, 0, 60, 0.6], [-10, 12, -28, 0.95], [14, 10, 20, 1.05], [0, 16, 4, 0.8], [26, 14, 46, 0.45]] as const;

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

function Part({ name, className, style }: { name: keyof typeof PARTS; className?: string; style?: Record<string, string | number> }) {
  const [x, y, width, height, sheetX, sheetY] = PARTS[name];
  const place = {
    left: percent(x, WIDTH),
    top: percent(y, HEIGHT),
    width: percent(width, WIDTH),
    aspectRatio: `${width} / ${height}`,
    backgroundSize: percent(SHEET.width, width),
    backgroundPosition: `${percent(sheetX, SHEET.width - width)} ${percent(sheetY, SHEET.height - height)}`,
  };
  return <span className={`${styles.part} ${className ?? ""}`} style={{ ...place, ...style } as CSSProperties} />;
}

const Group = ({ className, children }: { className?: string; children: ReactNode }) => <span className={`${styles.group} ${className ?? ""}`}>{children}</span>;

/**
 * The felt snowman. A still picture first. Once the page has settled, the same picture in parts takes its place
 * and plays a 7-second loop: he pats a snowball together, it crumbles, he looks up and waves.
 */
export function NewYearSnowman() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const load = () => {
      const sheet = new Image();
      sheet.src = asset(SHEET.file);
      // If it does not arrive, the still picture simply stays.
      sheet.decode().then(() => setIsReady(true), () => {});
    };
    const wait = () => void (timer = setTimeout(load, 2500));
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });
    return () => {
      window.removeEventListener("load", wait);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/images/seasonal/snowman.webp")} alt="" width={WIDTH} height={HEIGHT} fetchPriority="low" className={`${styles.still} ${isReady ? "invisible" : ""}`} />
      {isReady && (
        <span className={`${styles.group} ${styles.sway}`} style={{ "--sheet": `url(${asset(SHEET.file)})` } as CSSProperties} data-snowman-loop>
          <Group className={styles.nod}>
            <Part name="head" />
            <Group className={styles.look}>
              <Part name="face" />
              <Part name="eyeA" className={styles.blink} />
              <Part name="eyeB" className={styles.blink} />
            </Group>
            <Part name="hat" className={styles.hat} />
          </Group>
          <Part name="body" />
          <Part name="left" className={styles.left} />
          {PIECES.map(([x, y, roll, size], i) => <Part key={i} name="crumb" className={styles.piece} style={{ "--x": percent(x, PARTS.crumb[2]), "--y": percent(y, PARTS.crumb[2]), "--roll": percent(roll, PARTS.crumb[2]), "--size": size }} />)}
          <Part name="ball" className={styles.ball} />
          {FALLING.map(([x, size, start], i) => <Part key={i} name="crumb" className={styles.falling} style={{ "--x": percent(x, PARTS.crumb[2]), "--size": size, animationDelay: `${start - 7}s` }} />)}
          <Group className={styles.upper}>
            <Part name="upper" />
            <Group className={styles.fore}><Part name="fore" /></Group>
          </Group>
        </span>
      )}
    </>
  );
}
