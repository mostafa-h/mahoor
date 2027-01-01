/* Brand mark, icons and drawings. All decorative: no information lives only here. */
const WASH = 'fill="#D9E8E2" fill-opacity=".75"';
const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
};
const ticks = (cx: number, cy: number, r1: number, r2: number, n: number) =>
  Array.from({ length: n }, (_, i) => `M${polar(cx, cy, r1, (i * 360) / n)}L${polar(cx, cy, r2, (i * 360) / n)}`).join("");

const ICONS = {
  person: `<circle cx="12" cy="7.5" r="4"/><path d="M4 20.5c0-4 3.2-6 8-6s8 2 8 6z"/>`,
  mail: `<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>`,
  cap: `<path d="M12 5 1.5 10 12 15l10.500-5zM6 12.500V17c3.500 2.700 8.500 2.700 12 0v-4.500M22 10v6"/>`,
  cal: `<path d="M3 5h18v16H3zM3 10h18M8 2.500V7M16 2.500V7M8 15h3"/>`,
  bag: `<path d="M3 8h18v12H3zM9 8V4h6v4M3 13h18M12 12v3"/>`,
  chart: `<path d="M4 20v-7h4v7M10 20V8h4v12M16 20V4h4v16M2 20h20"/>`,
  coins: `<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v5c0 4 16 4 16 0V6M4 11v5c0 4 16 4 16 0v-5"/>`,
  target: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/><path d="m12 12 8-8"/>`,
  lock: `<path d="M5 10.500h14V21H5zM8 10.500V7a4 4 0 0 1 8 0v3.500M12 14.500v2.500"/>`,
  shield: `<path d="M12 2.500 20 5v7c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V5zM8.500 12l2.500 2.500 4.500-5"/>`,
  phone: `<path d="M7 2h10v20H7zM11 18.500h2"/>`,
  id: `<path d="M2.500 5h19v14h-19zM14 10h4.500M14 14h4.500"/><circle cx="8" cy="10.500" r="2"/><path d="M5 16c0-3.500 6-3.500 6 0"/>`,
  pin: `<path d="M12 22c5-6 7-9 7-12.500a7 7 0 0 0-14 0C5 13 7 16 12 22z"/><circle cx="12" cy="9.500" r="2.500"/>`,
  bank: `<path d="M3 9.500 12 4l9 5.500zM5 10v8M10 10v8M14 10v8M19 10v8M3 20.500h18"/>`,
  build: `<path d="M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18"/>`,
  pen: `<path d="M4 20l1-4L16 5l3 3L8 19z"/>`,
  warn: `<path d="M12 3l10 18H2zM12 10v5M12 17.5v1"/>`,
  search: `<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5.500 5.500"/>`,
  close: `<path d="M5 5l14 14M19 5 5 19"/>`,
  ok: `<path d="M4 12.5l5.5 5.5L20 6.5"/>`,
  info: `<path d="M12 11v7M12 6v2.4M3 3h18v18H3z"/>`,
  file: `<path d="M5 2.500h9l5 5V21.500H5zM14 2.500v5h5M8.500 12h7M8.500 16h7"/>`,
  out: `<path d="M14 4h6v6M20 4 11 13M17 13v7H4V7h7"/>`,
};
export type IconName = keyof typeof ICONS;

export const Icon = ({ name, size = 22 }: { name: IconName; size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={size < 21 ? 2.6 : 1.8} strokeLinejoin="round" strokeLinecap="round" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />
);
export const Mark = () => (
  <svg className="mark" aria-hidden="true" viewBox="0 0 76 52"><path d="M2 50V12L11 2h16l29 34V2h18v36L64 50H49L20 16v20L8 50z" fill="currentColor" /></svg>
);
export const Arrow = () => (
  <svg className="arr" aria-hidden="true" width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M1 8h19M13.500 1.500 20 8l-6.500 6.500" /></svg>
);
export const Hazard = ({ n }: { n: number }) => (
  <svg className="haz" aria-hidden="true" viewBox={`0 0 ${n * 26 + 18} 34`} fill="#FFC801">
    {Array.from({ length: n }, (_, i) => <path key={i} d={`M${i * 26} 34 ${i * 26 + 22} 0h14L${i * 26 + 14} 34z`} />)}
  </svg>
);
export const Orb = () => (
  <svg className="orb only" aria-hidden="true" viewBox="0 0 190 130"><path d="M0 4h190M0 66h190M95 0v130M60 126 150 14" strokeOpacity=".7" /><circle cx="95" cy="66" r="54" /><circle cx="95" cy="66" r="3" fill="#D9E8E2" /><path d="M95 12c40 20 40 88 0 108" /></svg>
);

const CANDLES = [[150, 40, 166, 26], [140, 30, 156, 20], [146, 44, 160, 30], [122, 46, 138, 24], [128, 40, 146, 28], [104, 44, 124, 20], [92, 40, 112, 30], [98, 34, 114, 22], [74, 44, 96, 26], [66, 36, 86, 24], [48, 46, 72, 28]];
const lines = (x: number, y: number, widths: number[], gap = 10) => widths.map((w, i) => `M${x} ${y + i * gap}h${w}`).join("");
const seal = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="15" fill="#FFC801" stroke="#172B36"/><circle cx="${x}" cy="${y}" r="10" stroke="#172B36"/><path d="M${x - 5} ${y}l4 4 7-8" stroke="#172B36" stroke-width="2.200"/>`;

const DRAWINGS = {
  start: () =>
    `<path ${WASH} d="M24 66h72v80H24zM144 66h72v80h-72z"/><path d="M24 66l10-10h72l-10 10M106 56v80l-10 10M144 66l10-10h72l-10 10M226 56v80l-10 10M34 82h52M34 92h38M34 102h46M154 82h52M154 92h38M154 102h46"/><circle cx="60" cy="125" r="8" fill="#F1F6F4"/><circle cx="180" cy="125" r="8" fill="#F1F6F4"/><path d="M100 90h36m-8-7 8 7-8 7M140 118h-36m8-7-8 7 8 7" stroke="#172B36" stroke-width="2.200"/><circle cx="120" cy="104" r="42" stroke="#9db2b1" stroke-dasharray="3 4"/>`,
  identity: () =>
    `<circle cx="118" cy="98" r="92" stroke="#9db2b1" stroke-dasharray="3 4"/>
    <path ${WASH} d="M74 150C62 132 50 112 52 84 54 44 86 20 122 20c34 0 54 22 57 52l4 13c0 5-2 7 0 12l12 21c1 4-3 6-9 6l2 8-4 4 3 6c0 4-4 5-5 8 2 9-3 16-13 16-13 1-25-3-33-8l-3 16 4 24H62c10-14 14-30 12-48z"/>
    <path d="M122 20c-6 14-6 26-2 38l59 14M120 58c-14-2-28 2-38 10M86 34c10 6 22 8 34 6M56 68c10-4 18-4 26 0M179 72l-28 8-10 24 14 20 31 0M141 104l-20-4M155 124l-8 30M133 158l-6-28 28-6M150 82c8-4 18-4 26 0l-6 7c-7 2-14 0-20-7zM163 84v5"/>
    <circle cx="104" cy="98" r="27" fill="#F1F6F4"/><circle cx="104" cy="98" r="20"/><circle cx="104" cy="98" r="11" fill="#D9E8E2"/><circle cx="104" cy="98" r="4" fill="#45626b"/><path d="${ticks(104, 98, 21, 26, 20)}"/>
    <path d="M92 123c2 24-2 46-14 74M102 125c3 26 0 50-6 72M112 124c6 26 6 48 4 74M82 152l40-6M80 168l42-4M72 184l54-2M76 116c-6 4-10 4-16 2"/><path d="M160 84h64M224 78v12M104 98 30 42M24 42h12" stroke="#9db2b1"/>`,
  contact: () =>
    `<path d="M20 150 92 120l56 22 72-32v44l-72 32-56-22-72 26z" ${WASH}/><path d="M92 120v44M148 142v44M20 172l72-30 56 22 72-32M56 135v42M184 126v44"/><path d="M34 178l40-24 30 6 34-18 30 10 38-30" stroke="#FF9932" stroke-dasharray="6 4" stroke-width="2"/><path d="M120 136c26-32 38-48 38-68a38 38 0 0 0-76 0c0 20 12 36 38 68z" fill="#F1F6F4"/><path d="M120 126c20-26 30-40 30-58a30 30 0 0 0-60 0c0 18 10 32 30 58z"/><circle cx="120" cy="66" r="15" fill="#FFC801" stroke="#172B36"/><circle cx="120" cy="66" r="5" fill="#172B36"/><path d="${ticks(120, 66, 44, 50, 36)}M158 66h62M220 60v12" stroke="#9db2b1"/>`,
  work: () => `<path ${WASH} d="M50 56h140v78H50z"/><path d="M50 56l14-14h140l-14 14M204 42v78l-14 14M96 56V34h52v22M102 56V40h40v16M50 90h140l14-14M112 82h16v18h-16zM58 64h28M58 70h16M160 118h22"/><path d="M30 154h180M34 150v8M206 150v8" stroke="#9db2b1"/><path d="M34 168h172" stroke-dasharray="10 5"/>`,
  finances: () =>
    `<path d="M18 170h206M18 170V22M18 130h206M18 90h206M18 50h206" stroke="#9db2b1"/>${CANDLES.map(([y, h], i) => `<path d="M${32 + i * 18} ${y - 12}v${h + 22}"/><path d="M${27 + i * 18} ${y}h10v${h * 0.6}h-10z" fill="${i % 3 === 2 ? "#F1F6F4" : "#45626b"}"/>`).join("")}<path d="M26 172 214 44" stroke="#FF9932" stroke-dasharray="6 4"/>`,
  agreements: () =>
    `<path d="M74 24h98l26 26v124H74z" fill="#F1F6F4" stroke="#9db2b1"/><path ${WASH} d="M50 34h98l26 26v124H50z"/><path d="M148 34v26h26${lines(64, 62, [60])}${lines(64, 80, [92, 96, 88, 96, 70])}"/><path d="M64 158c8-14 12 8 20-4s8 6 18-2 12 2 18-2" stroke="#172B36" stroke-width="2"/><path d="M64 166h62" stroke-dasharray="3 3"/>${seal(152, 158)}<path d="M132 148 206 74l10 10-74 74-14 4z" fill="#F1F6F4"/><path d="M198 82l10 10M132 148l10 10"/>`,
  exam: () =>
    `<path ${WASH} d="M44 30h112v150H44z"/><path d="M44 30l10-10h112l-10 10M166 20v150l-10 10"/>${[0, 1, 2, 3, 4].map((r) => `<path d="M56 ${52 + r * 25}h14" stroke-width="2"/>${[0, 1, 2, 3].map((c) => `<circle cx="${86 + c * 18}" cy="${52 + r * 25}" r="6" fill="${(r * 3 + 1) % 4 === c ? "#114C5A" : "#F1F6F4"}"/>`).join("")}`).join("")}<circle cx="190" cy="128" r="30" fill="#F1F6F4"/><circle cx="190" cy="128" r="24"/><path d="${ticks(190, 128, 20, 24, 12)}M190 98v-8M184 90h12"/><path d="M190 128v-16M190 128l11 6" stroke="#172B36" stroke-width="2.500"/>`,
  documents: () =>
    `<path ${WASH} d="M44 60h152v92H44z"/><path d="M44 60l10-10h152l-10 10M206 50v92l-10 10"/><circle cx="78" cy="94" r="12" fill="#F1F6F4"/><path d="M58 132c0-24 40-24 40 0z" fill="#F1F6F4"/><path d="M114 82h66M114 94h50M114 106h58M114 130h30"/><path d="M24 58V32h28M216 58V32h-28M24 154v26h28M216 154v26h-28" stroke="#172B36" stroke-width="2.500"/><path d="M18 114h204" stroke="#FF9932" stroke-width="2.500"/>${seal(180, 136)}`,
  review: (states: string[] = []) =>
    `<circle cx="120" cy="100" r="90" stroke="#9db2b1"/>${Array.from({ length: 8 }, (_, i) => {
      const a = i * 45 + 2, b = a + 41;
      const fill = { done: "#FFC801", now: "#D9E8E2" }[states[i]] ?? "none";
      return `<path d="M${polar(120, 100, 84, a)}A84 84 0 0 1 ${polar(120, 100, 84, b)}L${polar(120, 100, 64, b)}A64 64 0 0 0 ${polar(120, 100, 64, a)}z" fill="${fill}"/>`;
    }).join("")}<circle cx="120" cy="100" r="54"/><circle cx="120" cy="100" r="36" ${WASH}/><path d="${ticks(120, 100, 54, 60, 48)}M120 46v108M66 100h108"/><path d="M106 96v-8a14 14 0 0 1 28 0v8M100 96h40v26h-40z" fill="#F1F6F4" stroke="#172B36" stroke-width="2"/><path d="M120 105v8" stroke="#172B36" stroke-width="3"/>`,
};
export type DrawingName = keyof typeof DRAWINGS;

/** Every drawing shares one sheet: crop marks and dashed centre lines. */
export const Drawing = ({ name, states }: { name: DrawingName; states?: string[] }) => (
  <svg className="bp" data-tilt="" aria-hidden="true" viewBox="0 0 240 200" fill="none" stroke="#45626b" strokeWidth="1.3" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html:
    `<g stroke="#9db2b1" stroke-width=".9"><path d="M8 8h224v184H8z" stroke-dasharray="2 5"/><path d="M120 2v196M2 100h236" stroke-dasharray="9 4 2 4"/></g><path d="M2 8h12M8 2v12M226 8h12M232 2v12M2 192h12M8 186v12M226 192h12M232 186v12"/>` + DRAWINGS[name](states) }} />
);

const BANNER = `<defs><linearGradient id="sk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9c3c2"/><stop offset="1" stop-color="#4f7c87"/></linearGradient><linearGradient id="tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c6271"/><stop offset="1" stop-color="#114C5A"/></linearGradient><linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4453"/><stop offset="1" stop-color="#172B36"/></linearGradient></defs>
<path d="M0 0h720v220H0z" fill="url(#sk)"/><g fill="#7fa4a9"><path d="M40 60h46v160H40zM108 30h34v190h-34zM470 20h40v200h-40zM640 50h50v170h-50z"/></g><g fill="url(#tw)"><path d="M160 0h58v220h-58zM232 24h44v196h-44zM520 0h70v220h-70zM398 40h52v180h-52z"/></g>
<g stroke="#a9c3c2" stroke-opacity=".45" stroke-width="1.500"><path d="M172 0v220"/><path d="M184 0v220"/><path d="M196 0v220"/><path d="M208 0v220"/><path d="M244 0v220"/><path d="M256 0v220"/><path d="M268 0v220"/><path d="M534 0v220"/><path d="M548 0v220"/><path d="M562 0v220"/><path d="M576 0v220"/><path d="M410 0v220"/><path d="M422 0v220"/><path d="M434 0v220"/></g>
<path d="M0 220C150 210 260 170 350 110 440 50 560 26 720 34v34C580 60 480 84 410 130 340 178 260 208 190 220z" fill="#D9E8E2"/><path d="M190 220c70-12 150-42 220-90C480 84 580 60 720 68v26C590 84 500 106 436 146c-44 30-86 58-130 74z" fill="url(#dk)"/><path d="M0 150c120 10 230-4 330-60l26 14C250 170 130 196 0 190z" fill="#2c6271"/><path d="M0 150c120 10 230-4 330-60" fill="none" stroke="#D9E8E2" stroke-width="3"/>
<path d="M420 220c10-70 70-110 160-110 60 0 110 12 140 26v84z" fill="#172B36"/><path d="M446 220c14-54 64-84 138-84 54 0 102 10 136 24M486 220c16-34 52-54 104-54 48 0 92 10 130 24" fill="none" stroke="#6f9aa4" stroke-width="2"/>
<g fill="none" stroke="#F1F6F4" stroke-opacity=".7" stroke-width="1.200"><circle cx="92" cy="92" r="46"/><ellipse cx="92" cy="92" rx="20" ry="46"/><path d="M46 92h92M54 68h76M54 116h76M92 34v116"/></g><g stroke="#F1F6F4" stroke-width="2" fill="none"><path d="M18 34V18h16M702 34V18h-16"/></g>`;
export const Banner = () => (
  <div className="bn" data-tilt="">
    <svg className="banner" aria-hidden="true" viewBox="0 0 720 220" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: BANNER }} />
    <span className="mono" aria-hidden="true">N 35.6892°<br />E 51.3890°</span>
    <Hazard n={4} />
  </div>
);
