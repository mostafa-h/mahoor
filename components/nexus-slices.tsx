import type { CSSProperties } from "react";
import "./nexus-slices.css";
import "./nexus-slices.settings.js"; // places, sizes, cuts and colours: change them there

/** The name of a cut, or its angle in degrees. */
type End = number | "flat" | "point" | "point-reverse" | "spear" | "spear-reverse";
type Point = [x: number, y: number];
type Slice = { page: string; title: string; colour: string; look: "number" | "drawing"; y: number; height: number; top: End; bottom: End; width?: number; x?: number };
type Settings = { slant?: number; width: number; gap: number; start: number; paleShapes: boolean; slices: Slice[] };
type Placed = Slice & { left: number; w: number; /** how far an edge moves to the left for every step down */ lean: number };
/** The part of the picture that is shown, in units. */
type Frame = { x: number; y: number; w: number; h: number };

const SLANT = 26.565; // degrees from upright, when the settings have no slant
const MIDDLE = 350; // slices turn around this height, so the picture stays in its place
const rad = (deg: number) => (deg * Math.PI) / 180;
const PAGE = { w: 1440, h: 900, menu: 338 }; // the screenshot, and where its side menu ends
const pct = (n: number, of: number) => `${+((n / of) * 100).toFixed(3)}%`;
const isDark = (hex: string) => [0.299, 0.587, 0.114].reduce((sum, part, i) => sum + part * parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16), 0) < 120;

/** Puts the slices side by side. `left` is where the left edge would meet the top of the picture. */
function line(set: Settings): Placed[] {
  const lean = Math.tan(rad(Math.min(60, Math.max(-60, Number(set.slant ?? SLANT) || 0))));
  let next = set.start + (lean - Math.tan(rad(SLANT))) * MIDDLE;
  return set.slices.map((s) => {
    const w = s.width ?? set.width, left = next + (s.x ?? 0);
    next += w + set.gap;
    return { ...s, w, left, lean };
  });
}
function around(slices: Placed[]): Frame {
  const x = Math.min(...slices.map((s) => s.left - Math.max(s.lean * s.y, s.lean * (s.y + s.height)))), y = Math.min(...slices.map((s) => s.y));
  return { x, y, w: Math.max(...slices.map((s) => s.left + s.w - Math.min(s.lean * s.y, s.lean * (s.y + s.height)))) - x, h: Math.max(...slices.map((s) => s.y + s.height)) - y };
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
  const { y, height: h, w, lean } = s, steep = Math.abs(lean), W = w + steep * h;
  const foot = Math.max(0, -lean * h), head = foot + lean * h; // where the left edge ends at the bottom and begins at the top
  const cut = Math.min(w * 0.75, h * 0.45, steep ? (w * 0.6) / steep : Infinity), way = lean < 0 ? -1 : 1;
  // A cut is a straight line through one corner of the end, given as a slope: above 0 it goes down to the right, below 0 up to the right.
  // `point` runs against the lean and `spear` along it. `point-reverse` is as deep as `point`, `spear-reverse` has the angle of `spear`.
  const point = (way * cut) / (w - steep * cut), back = (-way * cut) / (w + steep * cut), spear = (-way * cut * 0.8) / (w + steep * cut * 0.8);
  const named: Record<string, number> = { flat: 0, point, "point-reverse": back, spear, "spear-reverse": -spear };
  // A cut must not run along the sides, so it stops some degrees before their direction.
  const most = 90 - (Math.atan(steep) * 180) / Math.PI - 13.4, low = way > 0 ? -Math.min(80, most) : -80, high = way > 0 ? 80 : Math.min(80, most);
  const slope = (end: End) => named[end] ?? Math.tan(rad(Math.min(high, Math.max(low, Number(end) || 0))));
  const top = slope(s.top), bottom = slope(s.bottom);
  // Slopes down to the right: the tip is the left corner on top and the right corner at the bottom. Otherwise the other way round.
  const topTip = top > 0 ? head : head + w, bottomTip = bottom > 0 ? foot + w : foot;
  let shape: Point[] = [[head, 0], [head + w, 0], [foot + w, h], [foot, h]];
  shape = trim(shape, ([px, py]) => py - top * (px - topTip));
  const both = trim(shape, ([px, py]) => h + bottom * (px - bottomTip) - py);
  if (both.length > 2) shape = both; // on a short slice two long cuts can leave nothing: then only the top is cut
  const outline = shape.map(([px, py]) => `${pct(px, W)} ${pct(py, h)}`).join(",");
  // Put the number or the drawing of the page in the middle of the slice, and keep the picture larger than the slice.
  const focus = s.look === "number" ? { x: 468, y: 215, size: 178, at: 0.34 } : { x: 505, y: s.page === "08" ? 640 : 695, size: 262, at: 0.74 };
  const scale = Math.max(Math.min((w * 0.98) / focus.size, 0.75), (h / PAGE.h) * 1.04, W / PAGE.w), t = focus.at;
  const keep = (n: number, min: number) => Math.min(0, Math.max(min, n));
  const dx = keep(foot + w / 2 + lean * h * (1 - t) - focus.x * scale, W - PAGE.w * scale), dy = keep(t * h - focus.y * scale, h - PAGE.h * scale);
  return {
    box: { left: pct(s.left - lean * (y + h) - foot - f.x, f.w), top: pct(y - f.y, f.h), width: pct(W, f.w), height: pct(h, f.h), clipPath: `polygon(${outline})`, background: s.colour },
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

  const board = (list: Placed[], f: Frame, kind: string, behind: Placed[] = []) => (
    <div key={kind} className={"nxp-board " + kind} style={{ aspectRatio: `${f.w}/${f.h}` }}>
      {behind.map((s, i) => <div key={"pale" + i} className="nxp-slice nxp-pale" style={place(s, f).box} />)}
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

  // Two pale shapes behind the slices, with the same slant.
  const lean = slices[0].lean, turn = (lean - Math.tan(rad(SLANT))) * MIDDLE;
  const pale = (left: number, w: number, y: number, height: number, cut: number): Placed => ({ page: "", title: "", colour: "currentColor", look: "number", left: wide.x + left * wide.w + turn, w, lean, y: wide.y + y * wide.h, height: height * wide.h, top: cut, bottom: cut });
  const shapes = set.paleShapes ? [pale(0.37, 173, 0, 0.62, lean < 0 ? -39 : 39), pale(0.917, 148, 0.14, 0.86, 0)] : [];

  return (
    <section className="nxp" aria-label="NEXUS / ID">
      <div className="nxp-fit" style={{ "--ratio": wide.w / wide.h } as CSSProperties}>
        <div className="nxp-names">
          <p>NEXUS / ID</p>
          <ol>{slices.map((s, i) => <li key={i} style={{ borderColor: `color-mix(in srgb,${s.colour} 80%,currentColor)` }}><span>{s.page}</span>{s.title}</li>)}</ol>
        </div>
        {board(slices, wide, "nxp-wide", shapes)}
        <div className="nxp-rows">{rows.map((r, i) => { const f = around(r); return board(r, { ...f, x: f.x - (rowWidth - f.w) / 2, w: rowWidth }, "nxp-row" + i); })}</div>
      </div>
    </section>
  );
}
