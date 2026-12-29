"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { isNewYearThemeActive } from "@/config/seasonal";
import { asset } from "@/lib/urls";
import styles from "./new-year-hero-overlay.module.css";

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

/** Snow and a felt snowman behind the hero's content. The page is static, so only the browser can tell when the two weeks are over. */
export function NewYearHeroOverlay() {
  const isActive = useSyncExternalStore(never, isNewYearThemeActive, inStaticPage);
  if (!isActive) return null;

  return (
    <div className={styles.overlay} data-new-year aria-hidden="true">
      {FLAKES.map((flake, i) => <span key={i} className={styles.flake} style={flake} />)}
      <span className={styles.snowman}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/images/seasonal/snowman.webp")} alt="" width={440} height={565} fetchPriority="low" />
      </span>
    </div>
  );
}
