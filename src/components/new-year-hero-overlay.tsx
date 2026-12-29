"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { NEW_YEAR_DURATION_DAYS, isNewYearThemeActive, newYearStart } from "@/config/seasonal";
import styles from "./new-year-hero-overlay.module.css";
import { NewYearSnowman } from "./new-year-snowman";

/** Spread by fixed steps instead of at random, so the server and the browser draw the same snow. */
const FLAKES = Array.from({ length: 36 }, (_, i) => {
  const depth = ((i * 7) % 10) / 9; // 0 is far away, 1 is close
  const seconds = Math.round(22 - depth * 9);
  return {
    "--x": `${((i * 61.8) % 100).toFixed(1)}%`,
    "--y": `${((i * 37.3) % 96).toFixed(1)}%`,
    "--size": `${(5 + depth * 9).toFixed(1)}px`,
    "--fade": (0.6 + depth * 0.35).toFixed(2),
    "--fall": `${seconds}s`,
    "--delay": `${-((i * 5) % seconds)}s`,
    "--sway": `${4 + (i % 4)}s`,
  } as CSSProperties;
});

const never = () => () => {};
const inStaticPage = () => true;

/** The page may have been built before the two weeks ended. This hides the look before it is painted, and React removes it a moment later. */
const HIDE_WHEN_OVER = `(o=>{if(!o.dataset.newYear)return;const s=new Date(o.dataset.newYear+"T00:00"),e=new Date(s);e.setDate(e.getDate()+${NEW_YEAR_DURATION_DAYS});const n=Date.now();o.hidden=!(n>=s&&n<e)})(document.currentScript.parentElement)`;

/** Snow and a felt snowman behind the hero's content. The page is static, so only the browser can tell when the two weeks are over. */
export function NewYearHeroOverlay({ start }: { start?: string }) {
  const isActive = useSyncExternalStore(never, () => isNewYearThemeActive(start), inStaticPage);
  if (!isActive) return null;

  return (
    <div className={styles.overlay} data-new-year={newYearStart(start)} aria-hidden="true" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: HIDE_WHEN_OVER }} />
      {FLAKES.map((flake, i) => <span key={i} className={styles.flake} style={flake} />)}
      <span className={styles.snowman}><NewYearSnowman /></span>
    </div>
  );
}
