const line = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** One small drawing for each step of an order. */
export const STEP_ART = [
  <svg key="choose" viewBox="0 0 80 80" {...line}>
    <rect x="22" y="8" width="36" height="64" rx="7" /><path d="M36 64h8" />
    <circle cx="40" cy="34" r="12" stroke="var(--color-honey)" strokeDasharray="4 4" /><path d="M40 40c-6-4-7-9-3.5-10.5 2-.8 3.5 1.5 3.5 1.500s1.5-2.3 3.5-1.500C47 31 46 36 40 40Z" />
  </svg>,
  <svg key="sew" viewBox="0 0 80 80" {...line}>
    <circle cx="36" cy="46" r="26" /><path d="M31 20v-7h10v7" />
    <path d="M22 50c6-10 12 6 18-3s10-9 14-19" stroke="var(--color-honey)" strokeDasharray="5 4.5" /><path d="M53 29 69 9c3-1 4 1 3 3L55 31Z" />
  </svg>,
  <svg key="ship" viewBox="0 0 80 80" {...line}>
    <path d="M12 28 40 14l28 14v30L40 72 12 58Z" /><path d="m12 28 28 14 28-14M40 42v30" />
    <path d="m26 21 28 14v12" stroke="var(--color-honey)" strokeDasharray="5 4.5" />
  </svg>,
];
