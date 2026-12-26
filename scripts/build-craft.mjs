// Draws the small craft pieces around the hero hoop: thread spools, scissors and stitched flowers.
// Writes plain SVG files to public/images/craft. Run with: npm run craft
import { mkdir, writeFile } from "node:fs/promises";

const OUT = "public/images/craft";
const n = (value) => Number(value.toFixed(1));

// A fixed seed keeps the files identical from one run to the next.
let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const svg = (width, height, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">${body}</svg>\n`;

const WOOD = '<linearGradient id="w" x1="0" x2="1"><stop stop-color="#c98f55"/><stop offset=".3" stop-color="#f1d2a2"/><stop offset=".62" stop-color="#dcae74"/><stop offset="1" stop-color="#a86f3c"/></linearGradient><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f6dfb8"/><stop offset="1" stop-color="#d9a668"/></linearGradient>';

function spool([dark, mid, light, shine]) {
  let wraps = "";
  for (let i = 0; i < 34; i++) {
    const y = 32 + i * 2.5;
    const bulge = 3.5 * Math.sin((i / 33) * Math.PI);
    const turn = `M${n(27 - bulge)} ${n(y)}Q60 ${n(y + 13)} ${n(93 + bulge)} ${n(y + (i % 2 ? 1 : -0.6))}`;
    wraps += `<path d="${turn}" stroke="${i % 2 ? mid : light}" stroke-width="2.3" stroke-opacity="${n(0.7 + rand() * 0.3)}"/><path d="${turn}" transform="translate(0 1.2)" stroke="${dark}" stroke-width=".5" stroke-opacity=".6"/>`;
  }
  return svg(120, 150, `<defs>${WOOD}<linearGradient id="s" x1="0" x2="1"><stop stop-color="${dark}" stop-opacity=".75"/><stop offset=".3" stop-color="${shine}" stop-opacity=".5"/><stop offset=".58" stop-color="${mid}" stop-opacity="0"/><stop offset="1" stop-color="${dark}" stop-opacity=".85"/></linearGradient></defs>
<path d="M18 120c0 8 19 14 42 14s42-6 42-14v9c0 8-19 14-42 14s-42-6-42-14Z" fill="url(#w)"/><ellipse cx="60" cy="120" rx="42" ry="14" fill="url(#t)"/>
<path d="M27 30Q20 74 27 118Q60 132 93 118Q100 74 93 30Z" fill="${mid}"/><g stroke-linecap="round">${wraps}</g><path d="M27 30Q20 74 27 118Q60 132 93 118Q100 74 93 30Z" fill="url(#s)"/>
<path d="M18 20c0 8 19 14 42 14s42-6 42-14v8c0 8-19 14-42 14s-42-6-42-14Z" fill="url(#w)"/><ellipse cx="60" cy="20" rx="42" ry="14" fill="url(#t)"/><ellipse cx="60" cy="20" rx="34" ry="10.5" stroke="#c99a60" stroke-width="1"/><ellipse cx="60" cy="20" rx="10" ry="3.6" fill="#6b4425"/><ellipse cx="60" cy="21.2" rx="8" ry="2.2" fill="#3b2413"/>`);
}

/** Satin stitch: threads laid side by side across a petal, darker where they dive into the cloth. */
function petal(x, y, angle, length, width, colors) {
  const threads = 9;
  let out = `<path d="M0 0C${n(width)} ${n(-length * 0.3)} ${n(width * 0.9)} ${n(-length)} 0 ${n(-length)}C${n(-width * 0.9)} ${n(-length)} ${n(-width)} ${n(-length * 0.3)} 0 0Z" fill="${colors[0]}"/>`;
  for (let i = 0; i < threads; i++) {
    const t = (i / (threads - 1)) * 2 - 1;
    const tip = -length * (1 - 0.3 * t * t) + rand() * 1.6;
    out += `<path d="M${n(t * width * 0.16)} ${n(-1.5)}Q${n(t * width * 0.95)} ${n(tip * 0.5)} ${n(t * width * 0.55)} ${n(tip)}" stroke="${colors[1 + (i % (colors.length - 1))]}" stroke-width="${n(width / 5.6)}"/>`;
  }
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})">${out}</g>`;
}

function knots(x, y, radius, colors, count = 16) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const r = radius * Math.sqrt(i / count);
    const a = i * 2.4;
    const cx = n(x + Math.cos(a) * r);
    const cy = n(y + Math.sin(a) * r);
    out += `<circle cx="${cx}" cy="${cy}" r="${n(radius * 0.27)}" fill="${colors[i % colors.length]}"/><circle cx="${n(cx - radius * 0.07)}" cy="${n(cy - radius * 0.08)}" r="${n(radius * 0.09)}" fill="#fff" fill-opacity=".45"/>`;
  }
  return out;
}

const flower = (x, y, petals, length, width, colors, heart, turn = 0) =>
  Array.from({ length: petals }, (_, i) => petal(x, y, turn + (i * 360) / petals, length, width, colors)).join("") + knots(x, y, length * 0.27, heart);

/** Stem stitch: short slanted stitches that overlap like a rope. */
function stem([x0, y0], [cx, cy], [x1, y1], colors) {
  const steps = Math.round(Math.hypot(x1 - x0, y1 - y0) / 6);
  let out = "";
  for (let i = 0; i < steps; i++) {
    const at = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1];
    const [ax, ay] = at(i / steps);
    const [bx, by] = at(Math.min(1, (i + 1.5) / steps));
    out += `<path d="M${n(ax - 0.8)} ${n(ay - 0.8)}L${n(bx + 0.8)} ${n(by + 0.8)}" stroke="${colors[i % colors.length]}" stroke-width="3.2"/>`;
  }
  return out;
}

const GREEN = ["#4f7340", "#5f874c", "#7ba364", "#6c9657"];
const ROSE = ["#c04a63", "#d9657c", "#ec8fa0", "#e27a8e"];
const SUN = ["#cf8f22", "#e5a93a", "#f6cf6c", "#efbc4d"];
const SKY = ["#3f6fa8", "#5688c4", "#86b0de", "#6e9dd2"];
const LILAC = ["#7d62a8", "#977cc2", "#b9a2dc", "#a78ed0"];
const WHITE = ["#ded5c6", "#ffffff", "#f3ede2", "#faf6ee"];
const HEART = ["#7a4a21", "#9c632e", "#5f3716"];
const YOLK = ["#e0a02c", "#f3c052", "#cf8a1d"];
const round = (body) => `<g stroke-linecap="round">${body}</g>`;

const sprig = svg(220, 240, round(
  stem([112, 232], [118, 160], [96, 88], GREEN) + stem([114, 190], [150, 160], [166, 128], GREEN) + stem([112, 206], [70, 190], [48, 158], GREEN) +
  petal(112, 206, 62, 40, 13, GREEN) + petal(110, 170, -66, 42, 13, GREEN) + petal(140, 164, 96, 32, 11, GREEN) + petal(76, 192, -122, 30, 10, GREEN) +
  flower(96, 72, 9, 48, 15, ROSE, YOLK) + flower(172, 114, 8, 34, 11, WHITE, YOLK, 12) + flower(42, 148, 7, 29, 11, SKY, YOLK, 8),
));

const sunflower = svg(190, 170, round(
  petal(66, 96, -118, 56, 17, GREEN) + petal(116, 112, 122, 54, 16, GREEN) +
  flower(92, 82, 15, 58, 12, SUN, HEART) + knots(92, 82, 19, HEART, 34),
));

const lavender = svg(130, 220, round(
  stem([66, 214], [72, 130], [60, 40], GREEN) + stem([68, 176], [92, 130], [104, 84], GREEN) + petal(68, 178, -52, 40, 10, GREEN) + petal(70, 160, 46, 34, 9, GREEN) +
  [[60, 40, 9], [104, 84, 6]].map(([x, y, rows]) =>
    Array.from({ length: rows }, (_, i) => petal(x + i * 0.9, y + i * 9, -48, 17, 6, LILAC) + petal(x + i * 0.9, y + i * 9, 48, 17, 6, LILAC)).join("") + petal(x, y, 0, 18, 6, LILAC)).join(""),
));

const blade = (flip) => `<g transform="translate(80 118) rotate(${flip * 11}) scale(${flip} 1)">
<path d="M-7 6C-9-30-5-78 3-112 9-76 11-34 8 4Z" fill="url(#steel)"/><path d="M3-112C1-76 0-34 1 4" stroke="#fff" stroke-opacity=".8" stroke-width="1.4"/>
<path d="M-4 4C-6 22-13 30-22 40" stroke="url(#brass)" stroke-width="9"/><ellipse cx="-31" cy="65" rx="20" ry="27" transform="rotate(24 -31 65)" stroke="url(#brass)" stroke-width="8"/><ellipse cx="-31" cy="65" rx="20" ry="27" transform="rotate(24 -31 65)" stroke="#fff3cf" stroke-opacity=".7" stroke-width="1.4"/>
<path d="M-9 24c-9-3-15 1-14 8" stroke="url(#brass)" stroke-width="4"/></g>`;
const scissors = svg(160, 220, `<defs><linearGradient id="steel" x1="0" x2="1"><stop stop-color="#b9b4ab"/><stop offset=".5" stop-color="#f4f1ea"/><stop offset="1" stop-color="#a39d92"/></linearGradient><linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3d489"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#a87422"/></linearGradient></defs><g stroke-linecap="round">${blade(1)}${blade(-1)}<circle cx="80" cy="118" r="6.5" fill="url(#brass)"/><path d="m76.500 121 7-6" stroke="#8a5c17" stroke-width="1.6"/></g>`);

await mkdir(OUT, { recursive: true });
const files = {
  "spool-honey": spool(["#a86d15", "#dfa63c", "#f0c566", "#fff0c4"]),
  "spool-rose": spool(["#9c3850", "#d6647c", "#ea93a4", "#ffe3e8"]),
  "spool-sage": spool(["#4b6b3b", "#7fa269", "#a4c290", "#eef8e4"]),
  "flower-sprig": sprig, "flower-sun": sunflower, "flower-lavender": lavender, scissors,
};
await Promise.all(Object.entries(files).map(([name, body]) => writeFile(`${OUT}/${name}.svg`, body)));
console.log(Object.entries(files).map(([name, body]) => `${name}.svg ${(body.length / 1024).toFixed(1)} KB`).join("\n"));
