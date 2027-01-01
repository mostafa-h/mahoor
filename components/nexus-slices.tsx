import "./nexus-slices.css";

/** How a slice ends: "flat", "point" (cut against the lean, like the tip of a blade) or "spear" (cut along the lean, longer and sharper). */
type End = "flat" | "point" | "spear";
type Slice = { no: string; title: string; colour: string; dark?: boolean; /** what the picture is centred on */ look: "number" | "drawing"; y: number; h: number; top: End; bottom: End };

// Places and heights are in the units of the board: 1360 x 700.
const SLICES: Slice[] = [
  { no: "01", title: "Personal identity", colour: "#172b36", dark: true, look: "drawing", y: 318, h: 290, top: "flat", bottom: "flat" },
  { no: "02", title: "Contact & address", colour: "#ffc801", look: "number", y: 130, h: 400, top: "point", bottom: "point" },
  { no: "03", title: "Professional details", colour: "#8fa6a6", look: "drawing", y: 262, h: 380, top: "flat", bottom: "flat" },
  { no: "04", title: "Financial profile", colour: "#114c5a", dark: true, look: "number", y: 20, h: 410, top: "flat", bottom: "point" },
  { no: "05", title: "Agreements", colour: "#ff9932", look: "drawing", y: 205, h: 450, top: "point", bottom: "flat" },
  { no: "06", title: "Online trading exam", colour: "#b9d0c8", look: "number", y: 70, h: 330, top: "flat", bottom: "flat" },
  { no: "07", title: "Documents", colour: "#2e6f7e", dark: true, look: "drawing", y: 290, h: 400, top: "point", bottom: "point" },
  { no: "08", title: "Final review", colour: "#ffdb5c", look: "number", y: 105, h: 350, top: "spear", bottom: "flat" },
];
/** The same slices in two rows for narrow screens, on a board of 360 x 640: place and height only. */
const NARROW = [[70, 180], [0, 230], [60, 235], [10, 190], [385, 180], [330, 190], [350, 265], [325, 200]];

const LEAN = 0.5; // how far an edge moves sideways for every step down
const PAGE = { w: 1440, h: 900, menu: 338 }; // the screenshot, and where its side menu ends
const pct = (n: number, of: number) => `${+((n / of) * 100).toFixed(3)}%`;

type Board = { w: number; h: number; slice: number; x: (i: number) => number };
const WIDE: Board = { w: 1360, h: 700, slice: 124, x: (i) => 362 + i * 131 };
const TALL: Board = { w: 360, h: 640, slice: 56, x: (i) => (i < 4 ? 127 : 283) + (i % 4) * 60 };

function place(s: Slice, b: Board, i: number) {
  const { y, h } = s, w = b.slice, W = w + LEAN * h, cut = w * 0.75;
  const at = (x: number, top: number) => `${pct(x, W)} ${pct(top, h)}`;
  // The long edges, at a height measured from the top of the slice.
  const left = (top: number) => at(LEAN * (h - top), top), right = (top: number) => at(w + LEAN * (h - top), top);
  const head = { flat: [left(0), right(0)], point: [left(0), right(cut)], spear: [left(cut * 0.8), right(0)] }[s.top];
  const foot = { flat: [right(h), left(h)], point: [right(h), left(h - cut)], spear: [right(h - cut * 0.8), left(h)] }[s.bottom];
  // Put the number or the drawing of the page in the middle of the slice, and keep the picture larger than the slice.
  const focus = s.look === "number" ? { x: 468, y: 215, size: 178, at: 0.34 } : { x: 505, y: s.no === "08" ? 640 : 695, size: 262, at: 0.74 };
  const scale = Math.max((w * 0.98) / focus.size, (h / PAGE.h) * 1.04, W / PAGE.w), t = focus.at;
  const keep = (n: number, min: number) => Math.min(0, Math.max(min, n));
  const dx = keep(w / 2 + LEAN * h * (1 - t) - focus.x * scale, W - PAGE.w * scale), dy = keep(t * h - focus.y * scale, h - PAGE.h * scale);
  return {
    box: { left: pct(b.x(i) - LEAN * (y + h), b.w), top: pct(y, b.h), width: pct(W, b.w), height: pct(h, b.h), clipPath: `polygon(${[...head, ...foot].join(",")})`, background: s.colour },
    img: { left: pct(dx, W), top: pct(dy, h), width: pct(PAGE.w * scale, W), height: pct(PAGE.h * scale, h) },
    // Turned into light lines, the dark side menu would be a pale patch, so dark slices cover it.
    menu: { left: pct(dx, W), width: pct(PAGE.menu * scale, W), background: s.colour },
  };
}

/** A still picture of all eight stages: nothing opens and nothing moves. */
export function NexusSlices({ base = "/nexus" }: { base?: string }) {
  const board = (b: Board, kind: string) => (
    <div className={"nxp-board nxp-" + kind}>
      {SLICES.map((s, i) => {
        const p = place(kind === "tall" ? { ...s, y: NARROW[i][0], h: NARROW[i][1] } : s, b, i);
        return <div key={s.no} className={"nxp-slice" + (s.dark ? " nxp-dark" : "")} style={p.box}><img src={`${base}/${s.no}-page.webp`} alt={`The page “${s.title}”`} style={p.img} />{s.dark && <b style={p.menu} />}<i style={{ background: s.colour }} /></div>;
      })}
    </div>
  );
  return (
    <section className="nxp" aria-label="NEXUS / ID">
      <div className="nxp-fit">
        <div className="nxp-names">
          <p>NEXUS / ID</p>
          <ol>{SLICES.map((s) => <li key={s.no} style={{ borderColor: `color-mix(in srgb,${s.colour} 80%,currentColor)` }}><span>{s.no}</span>{s.title}</li>)}</ol>
        </div>
        {board(WIDE, "wide")}
        {board(TALL, "tall")}
      </div>
    </section>
  );
}
