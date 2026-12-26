import Link from "next/link";
import { asset } from "@/lib/urls";
import { Float } from "./float";

type Props = {
  /** Path without the size: `<image>-480.webp` and `<image>-760.webp`, both square. */
  image: string;
  alt: string;
  product?: { slug: string; name: string };
};

/** What lies on the table around the hoop. Positions are percentages of the scene. */
const TABLE = [
  { file: "flower-sprig", width: 220, height: 240, place: "end-[-1%] top-[3%] w-[25%]", tilt: -16, seconds: 9 },
  { file: "scissors", width: 160, height: 220, place: "start-[1%] bottom-[2%] w-[19%]", tilt: 24, seconds: 8 },
  { file: "spool-rose", width: 120, height: 150, place: "end-[0%] bottom-[21%] w-[13%]", tilt: 9, seconds: 7 },
  { file: "spool-honey", width: 120, height: 150, place: "end-[7%] bottom-[2%] w-[18%]", tilt: -10, seconds: 8.5 },
  { file: "flower-sun", width: 190, height: 170, place: "end-[21%] bottom-[-3%] w-[21%]", tilt: 0, seconds: 10 },
  { file: "flower-lavender", width: 130, height: 220, place: "start-[1%] top-[27%] w-[12%]", tilt: 14, seconds: 7.5 },
];

const THREAD = "M293 361A186 186 0 1 1 319.6 57.5";
const TAIL = "C346 80 372 100 394 62";

/** The signature piece in its hoop, with the workshop laid out around it. */
export function HeroScene({ image, alt, product }: Props) {
  const src = (width: number) => asset(`${image}-${width}.webp`);
  const hoop = (
    <span className="relative block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src(760)}
        srcSet={`${src(480)} 480w, ${src(760)} 760w`}
        sizes="(min-width: 64rem) 24rem, 55vw"
        width={760}
        height={760}
        alt={alt}
        fetchPriority="high"
        className="absolute inset-[10.5%] size-[79%] rounded-full"
      />
      <svg viewBox="0 0 400 400" className="relative block w-full overflow-visible" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="beech" gradientUnits="userSpaceOnUse" x1="50" y1="30" x2="350" y2="370">
            <stop stopColor="#f6dfb8" /><stop offset=".3" stopColor="#d6a56b" /><stop offset=".55" stopColor="#f2d5a6" /><stop offset=".8" stopColor="#c08a50" /><stop offset="1" stopColor="#e3ba83" />
          </linearGradient>
          <linearGradient id="screw" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f8dc95" /><stop offset="1" stopColor="#b57e28" /></linearGradient>
          <mask id="sewn" maskUnits="userSpaceOnUse" x="-20" y="-20" width="460" height="460">
            <path className="hero-thread" d={THREAD + TAIL} stroke="#fff" strokeWidth="14" pathLength="100" />
          </mask>
        </defs>
        <circle cx="200" cy="200" r="163" stroke="url(#beech)" strokeWidth="17" />
        <circle cx="200" cy="200" r="171" stroke="#9c6f4b" strokeOpacity=".35" strokeWidth="1" />
        <circle cx="200" cy="200" r="163.5" stroke="#8a5a30" strokeOpacity=".5" strokeWidth="1.3" />
        <circle cx="200" cy="200" r="154.5" stroke="#6b4425" strokeOpacity=".45" strokeWidth="1.6" />
        <circle cx="200" cy="200" r="167.5" stroke="#fff3da" strokeOpacity=".6" strokeWidth="1.2" />
        <rect x="183" y="16" width="11" height="24" rx="2.5" fill="url(#screw)" /><rect x="206" y="16" width="11" height="24" rx="2.5" fill="url(#screw)" />
        <rect x="174" y="23" width="56" height="5.5" rx="2" fill="#c9912f" /><rect x="228" y="18" width="13" height="15.5" rx="3" fill="url(#screw)" />
        <g mask="url(#sewn)" strokeLinecap="round">
          <path d={THREAD} stroke="#b87a1e" strokeWidth="3.6" strokeDasharray="14 9" />
          <path d={THREAD} stroke="#f7d78f" strokeWidth="1" strokeDasharray="10 13" strokeDashoffset="-2" transform="translate(0 -.8)" />
          <path d={`M319.6 57.5${TAIL}`} stroke="#b87a1e" strokeWidth="2.6" />
        </g>
        <g transform="translate(394 62) rotate(-56)">
          <path d="M-9-2.400C10-5 44-2.2 74 0 44 2.2 10 5-9 2.4-12 1-12-1-9-2.400Z" fill="#8d867b" />
          <path d="M-7-1.800C12-4 44-1.8 72-.3 44-.4 12-1.2-7-.4Z" fill="#f7f4ee" />
          <path d="M-5 0H7" stroke="#5a4b40" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
  const box = "relative mx-auto block w-[74%] rounded-full";

  return (
    <div className="relative mx-auto w-full max-w-[40rem] py-[4%]">
      <div aria-hidden="true">
        {TABLE.map(({ file, width, height, place, tilt, seconds }) => (
          <Float key={file} className={`absolute ${place}`} tilt={tilt} seconds={seconds}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(`/images/craft/${file}.svg`)} alt="" width={width} height={height} className="h-auto w-full drop-shadow-[0_8px_8px_rgb(125_86_56/0.28)]" />
          </Float>
        ))}
      </div>
      {product ? (
        <Link href={`/product/${product.slug}`} prefetch={false} className={box} aria-label={`${product.name}، افتح صفحة القطعة`}>{hoop}</Link>
      ) : (
        <div className={box}>{hoop}</div>
      )}
    </div>
  );
}
