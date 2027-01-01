import type { CSSProperties } from "react";
import "./nexus-slices.css";
import "./nexus-slices.settings.js"; // places, sizes, cuts and colours: change them there

/** The name of a cut, or its angle in degrees. */
type End = number | "flat" | "point" | "point-reverse" | "spear" | "spear-reverse";
type Point = [x: number, y: number];
type Slice = { page: string; title: string; colour: string; look: "number" | "drawing"; y: number; height: number; top: End; bottom: End; width?: number; x?: number };
type Settings = { width: number; gap: number; start: number; paleShapes: boolean; slices: Slice[] };
type Placed = Slice & { left: number; w: number };
/** The part of the picture that is shown, in units. */
type Frame = { x: number; y: number; w: number; h: number };

const LEAN = 0.5; // how far an edge moves sideways for every step down
const PAGE = { w: 1440, h: 900, menu: 338 }; // the screenshot, and where its side menu ends
const pct = (n: number, of: number) => `${+((n / of) * 100).toFixed(3)}%`;
const isDark = (hex: string) => [0.299, 0.587, 0.114].reduce((sum, part, i) => sum + part * parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16), 0) < 120;

/** Puts the slices side by side. `left` is where the left edge would meet the top of the picture. */
function line(set: Settings): Placed[] {
  let next = set.start;
  return set.slices.map((s) => {
    const w = s.width ?? set.width, left = next + (s.x ?? 0);
    next += w + set.gap;
    return { ...s, w, left };
  });
}
function around(slices: Placed[]): Frame {
  const x = Math.min(...slices.map((s) => s.left - LEAN * (s.y + s.height))), y = Math.min(...slices.map((s) => s.y));
  return { x, y, w: Math.max(...slices.map((s) => s.left + s.w - LEAN * s.y)) - x, h: Math.max(...slices.map((s) => s.y + s.height)) - y };
}

/** Cuts a shape along a line and keeps the side where `inside` is positive. */
function trim(shape: Point[], inside: (p: Point) => number): Point[] {
  return shape.flatMap((p, i) => {
    const q = shape[(i + 1) % shape.length], a = inside(p), b = inside(q), t = a / (a - b);
    const keep: Point[] = a >= -1e-6 ? [p] : [];
    return Math.min(a, b) < -1e-6 && Math.max(a, b) > 1e-6 ? [...keep, [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]] : keep;
  });
}

function place(s: Placed, f: Frame) {
  const { y, height: h, w } = s, W = w + LEAN * h, cut = Math.min(w * 0.75, h * 0.45);
  // A cut is a straight line through one corner of the end, given as a slope: above 0 it goes down to the right, below 0 up to the right.
  // `point` runs against the lean and `spear` along it. `point-reverse` is as deep as `point`, `spear-reverse` has the angle of `spear`.
  const spear = (cut * 0.8) / (w + LEAN * cut * 0.8);
  const named: Record<string, number> = { flat: 0, point: cut / (w - LEAN * cut), "point-reverse": -cut / (w + LEAN * cut), spear: -spear, "spear-reverse": spear };
  const slope = (end: End) => named[end] ?? Math.tan((Math.min(80, Math.max(-50, Number(end) || 0)) * Math.PI) / 180);
  const top = slope(s.top), bottom = slope(s.bottom);
  // Slopes down to the right: the tip is the left corner on top and the right corner at the bottom. Otherwise the other way round.
  const topTip = top > 0 ? LEAN * h : W, bottomTip = bottom > 0 ? w : 0;
  let shape: Point[] = [[LEAN * h, 0], [W, 0], [w, h], [0, h]];
  shape = trim(shape, ([px, py]) => py - top * (px - topTip));
  const both = trim(shape, ([px, py]) => h + bottom * (px - bottomTip) - py);
  if (both.length > 2) shape = both; // on a short slice two long cuts can leave nothing: then only the top is cut
  const outline = shape.map(([px, py]) => `${pct(px, W)} ${pct(py, h)}`).join(",");
  // Put the number or the drawing of the page in the middle of the slice, and keep the picture larger than the slice.
  const focus = s.look === "number" ? { x: 468, y: 215, size: 178, at: 0.34 } : { x: 505, y: s.page === "08" ? 640 : 695, size: 262, at: 0.74 };
  const scale = Math.max(Math.min((w * 0.98) / focus.size, 0.75), (h / PAGE.h) * 1.04, W / PAGE.w), t = focus.at;
  const keep = (n: number, min: number) => Math.min(0, Math.max(min, n));
  const dx = keep(w / 2 + LEAN * h * (1 - t) - focus.x * scale, W - PAGE.w * scale), dy = keep(t * h - focus.y * scale, h - PAGE.h * scale);
  return {
    box: { left: pct(s.left - LEAN * (y + h) - f.x, f.w), top: pct(y - f.y, f.h), width: pct(W, f.w), height: pct(h, f.h), clipPath: `polygon(${outline})`, background: s.colour },
    img: { left: pct(dx, W), top: pct(dy, h), width: pct(PAGE.w * scale, W), height: pct(PAGE.h * scale, h) },
    // Turned into light lines, the dark side menu would be a pale patch, so dark slices cover it.
    menu: { left: pct(dx, W), width: pct(PAGE.menu * scale, W), background: s.colour },
  };
}

/** A still picture of the stages: nothing opens and nothing moves. */
export function NexusSlices({ base = "/nexus" }: { base?: string }) {
  const set = (globalThis as unknown as { NEXUS_SLICES: Settings }).NEXUS_SLICES;
  const slices = line(set);
  if (!slices.length) return null;

  const board = (list: Placed[], f: Frame, kind: string) => (
    <div key={kind} className={"nxp-board " + kind} style={{ aspectRatio: `${f.w}/${f.h}` }}>
      {list.map((s, i) => {
        const p = place(s, f), dark = isDark(s.colour);
        return <div key={i} className={"nxp-slice" + (dark ? " nxp-dark" : "")} style={p.box}><img src={`${base}/${s.page}-page.webp`} alt={`The page “${s.title}”`} style={p.img} />{dark && <b style={p.menu} />}<i style={{ background: s.colour }} /></div>;
      })}
    </div>
  );

  // Wide screens: one picture, never smaller than 1360 x 700, that grows when the slices need more room. A short row stands in the middle of the free space.
  const a = around(slices), x = Math.min(0, a.x), y = Math.min(0, a.y), spare = Math.max(0, 1350 - a.x - a.w) / 2;
  const wide = { x: x - spare, y, w: Math.max(1360, a.x + a.w) - x, h: Math.max(700, a.y + a.h) - y };
  // Phones: rows of four, all at the same scale.
  const rows = Array.from({ length: Math.ceil(slices.length / 4) }, (_, i) => slices.slice(i * 4, i * 4 + 4));
  const rowWidth = Math.max(600, ...rows.map((r) => around(r).w));

  return (
    <section className={"nxp" + (set.paleShapes ? " nxp-pale" : "")} aria-label="NEXUS / ID">
      <div className="nxp-fit" style={{ "--ratio": wide.w / wide.h } as CSSProperties}>
        <div className="nxp-names">
          <p>NEXUS / ID</p>
          <ol>{slices.map((s, i) => <li key={i} style={{ borderColor: `color-mix(in srgb,${s.colour} 80%,currentColor)` }}><span>{s.page}</span>{s.title}</li>)}</ol>
        </div>
        {board(slices, wide, "nxp-wide")}
        <div className="nxp-rows">{rows.map((r, i) => { const f = around(r); return board(r, { ...f, x: f.x - (rowWidth - f.w) / 2, w: rowWidth }, "nxp-row" + i); })}</div>
      </div>
    </section>
  );
}
