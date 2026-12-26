const EDGES = {
  wave: { cloth: "M0 46C210 106 430 100 720 54S1230 -10 1440 34V122H0Z", seam: "M0 63C210 123 430 117 720 71S1230 7 1440 51" },
  slant: { cloth: "M0 90C260 86 1180 16 1440 8V122H0Z", seam: "M0 107C260 103 1180 33 1440 25" },
};

type Props = { edge?: keyof typeof EDGES; /** Tailwind fill of the band that comes next. */ fill: string; mirrored?: boolean; className?: string };

/** Where one band of cloth is laid over the next and held down with a running stitch. */
export function Hem({ edge = "wave", fill, mirrored = false, className = "" }: Props) {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" fill="none" aria-hidden="true" className={`-mb-px block h-[clamp(2.75rem,7.5vw,7rem)] w-full ${mirrored ? "-scale-x-100" : ""} ${className}`}>
      <path d={EDGES[edge].cloth} className={fill} />
      <path d={EDGES[edge].seam} stroke="var(--color-honey)" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="13 9" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
