import type { CSSProperties } from "react";
import "./nexus-slices.css";
import "./nexus-slices.settings.js"; // places, sizes, cuts and colours: change them there

type End = "flat" | "point" | "spear";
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

function place(s: Placed, f: Frame) {
  const { y, height: h, w } = s, W = w + LEAN * h, cut = Math.min(w * 0.75, h * 0.45);
  const at = (x: number, top: number) => `${pct(x, W)} ${pct(top, h)}`;
  // The long edges, at a height measured from the top of the slice.
  const left = (top: number) => at(LEAN * (h - top), top), right = (top: number) => at(w + LEAN * (h - top), top);
  const heads = { flat: [left(0), right(0)], point: [left(0), right(cut)], spear: [left(cut * 0.8), right(0)] };
  const feet = { flat: [right(h), left(h)], point: [right(h), left(h - cut)], spear: [right(h - cut * 0.8), left(h)] };
  const shape = [...(heads[s.top] ?? heads.flat), ...(feet[s.bottom] ?? feet.flat)];
  // Put the number or the drawing of the page in the middle of the slice, and keep the picture larger than the slice.
  const focus = s.look === "number" ? { x: 468, y: 215, size: 178, at: 0.34 } : { x: 505, y: s.page === "08" ? 640 : 695, size: 262, at: 0.74 };
  const scale = Math.max(Math.min((w * 0.98) / focus.size, 0.75), (h / PAGE.h) * 1.04, W / PAGE.w), t = focus.at;
  const keep = (n: number, min: number) => Math.min(0, Math.max(min, n));
  const dx = keep(w / 2 + LEAN * h * (1 - t) - focus.x * scale, W - PAGE.w * scale), dy = keep(t * h - focus.y * scale, h - PAGE.h * scale);
  return {
    box: { left: pct(s.left - LEAN * (y + h) - f.x, f.w), top: pct(y - f.y, f.h), width: pct(W, f.w), height: pct(h, f.h), clipPath: `polygon(${shape.join(",")})`, background: s.colour },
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
