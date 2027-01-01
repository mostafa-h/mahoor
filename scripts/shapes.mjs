// Writes src/app/shapes.css: every slanted shape, with a small curve where two edges meet.
// Change a point or a radius here, then run: npm run shapes
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const STEPS = 4; // straight pieces in one curve; with these radii nobody can see them
const SAMPLE = { "%": 10, px: 1, slot: 82, c1: 9, c2: 9 }; // only used to find the direction of an edge

const plus = (a, b, k = 1) => { const o = { ...a }; for (const u in b) o[u] = (o[u] ?? 0) + b[u] * k; return o; };
const size = (a) => Object.entries(a).reduce((s, [u, n]) => s + n * SAMPLE[u], 0);
/** "55% - slot + 12" becomes { "%": 55, slot: -1, px: 12 } */
const read = (s) => {
  const o = {};
  for (const [, sign, n, unit] of s.matchAll(/([+-]?)\s*(\d+\.?\d*)?(%|slot|c1|c2)?/g)) {
    if (n === undefined && !unit) continue;
    o[unit ?? "px"] = (o[unit ?? "px"] ?? 0) + (sign === "-" ? -1 : 1) * Number(n ?? 1);
  }
  return o;
};
const show = (o) => {
  const parts = Object.entries(o).map(([u, n]) => [u, Math.round(n * 1000) / 1000]).filter(([, n]) => n);
  const one = ([u, n]) => (u === "%" ? `${n}%` : u === "px" ? `${n}px` : n === 1 ? `var(--${u})` : `${n}*var(--${u})`);
  if (!parts.length) return "0px";
  if (parts.length === 1 && ["%", "px"].includes(parts[0][0])) return one(parts[0]);
  return `calc(${parts.map(([u, n], i) => (i ? (n < 0 ? " - " : " + ") + one([u, Math.abs(n)]) : one([u, n]))).join("")})`;
};

/** Points run clockwise as "x, y, radius". `inset` moves the whole outline inwards, curves included, so a border keeps its thickness. */
function outline(points, inset = {}) {
  const v = points.map((p) => p.split(",").map(read));
  return v.flatMap(([x, y, r], i) => {
    const way = ([ax, ay], [bx, by]) => { const dx = size(bx) - size(ax), dy = size(by) - size(ay), l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
    const a = way(v.at(i - 1), v[i]), b = way(v[i], v[(i + 1) % v.length]);
    const turn = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]), side = Math.sign(turn), t = Math.tan(Math.abs(turn) / 2);
    return Array.from({ length: STEPS + 1 }, (_, k) => {
      const q = (turn * k) / STEPS, d = [a[0] * Math.cos(q) - a[1] * Math.sin(q), a[0] * Math.sin(q) + a[1] * Math.cos(q)];
      const inward = [-d[1], d[0]], at = (n) => -a[n] * t + side * ([-a[1], a[0]][n] - inward[n]);
      return [x, y].map((c, n) => show(plus(plus(c, r, at(n)), inset, inward[n]))).join(" ");
    });
  });
}
const polygon = (...a) => `polygon(${outline(...a).join(",")})`;

const FRAME = [
  "0,38,16", "26,12,16", "26%,12,8", "26% + 6,6,8", "55% - slot - 6,6,8", "55% - slot,12,8", "55% + slot,12,12", "55% + slot + 12,0,12", "100% - 40,0,18", "100%,40,18",
  "100%,58%,8", "100% - 5,58% + 5,8", "100% - 5,84%,8", "100%,84% + 5,8", "100%,100% - 30,16", "100% - 30,100%,16", "70%,100%,8", "70% - 5,100% - 5,8", "34%,100% - 5,8", "34% - 5,100%,8",
  "30,100%,16", "0,100% - 30,16", "0,42%,8", "5,42% - 5,8", "5,16%,8", "0,16% - 5,8",
];
const SIDE = [
  "0,26,16", "16,10,16", "34%,10,12", "34% + 10,0,12", "100% - 22,0,14", "100%,22,14", "100%,58%,8", "100% - 5,58% + 5,8", "100% - 5,84%,8", "100%,84% + 5,8",
  "100%,100% - 26,16", "100% - 26,100%,16", "14,100%,12", "0,100% - 14,12", "0,42%,8", "5,42% - 5,8", "5,16%,8", "0,16% - 5,8",
];
const LOW = [...SIDE.slice(0, 6), ...SIDE.slice(10, 14)]; // the side panel as a low bar: no room for side notches
// A button: two cuts facing each other. The curve is as large as the cut; the square corners are round like the boxes.
const CUT = ["c1,0,c1", "100%,0,3", "100%,100% - c2,c2", "100% - c2,100%,c2", "0,100%,3", "0,c1,c1"];
const MIRROR = ["0,0,3", "100% - c1,0,c1", "100%,c1,c1", "100%,100%,3", "c2,100%,c2", "0,100% - c2,c2"];
const PILL = ["-8,0,3", "100% + 8,0,3", "100% + 8,100% - 8,8", "100%,100%,8", "-8,100%,3", "-8,8,8"];
// The bar a busy button shrinks to. As many points as CUT, so the browser can move one into the other.
const BAR = [["0", "-"], ["100%", "-"], ["100%", "+"], ["100%", "+"], ["0", "+"], ["0", "-"]].flatMap(([x, s]) => Array(STEPS + 1).fill(`${x} calc(50% ${s} 4px)`));

// Everything between the edge of the box and the inner side of its border. The box itself cuts off the outside; cutting twice would make the line paler.
const ring = (p) => { const i = outline(p, { bw: 1 }); return `polygon(evenodd,${["0 0", "100% 0", "100% 100%", "0 100%", "0 0", ...i, i[0]].join(",")})`; };
const FLIPPED = [".jumps button:nth-child(4n+2)", ".jumps button:nth-child(4n+3)"];

export const css = `/* Made by scripts/shapes.mjs. Do not edit: change the script and run "npm run shapes". */
/* --p0: outline, --p2: 2px inside it, --p4: 4px inside it */
.frame{--p0:${polygon(FRAME)};--p2:${polygon(FRAME, { px: 2 })};--p4:${polygon(FRAME, { px: 4 })}}
#side{--p0:${polygon(SIDE)};--p2:${polygon(SIDE, { px: 2 })}}
@media(max-width:1080px){#side{--p0:${polygon(LOW)};--p2:${polygon(LOW, { px: 2 })}}}
.steps li.pill{--cut:${polygon(PILL)}}
/* --cut: a box with two cut corners of the sizes --c1 and --c2 */
.btn,.phase,.quiet,.choices .ch,.cal td button,.docs .ok em,.bn .mono,.menu,.jumps button,.ch input[type=checkbox],.ch input.sw::before{--cut:${polygon(CUT)}}
.err,${FLIPPED}{--cut:${polygon(MIRROR)}}
.btn{--bar:polygon(${BAR.join(",")})}
/* --line: the border of such a box, equally thick all the way round */
.menu::after,.jumps button::after,.ch input[type=checkbox]::after{--line:${ring(CUT)}}
${FLIPPED.map((s) => s + "::after")}{--line:${ring(MIRROR)}}
`;

const file = new URL("../src/app/shapes.css", import.meta.url);
export const saved = () => readFileSync(file, "utf8");
if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(file, css);
