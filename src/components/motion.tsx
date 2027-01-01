"use client";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useLang, type Text } from "@/lib/i18n";
import { Icon, type IconName } from "./art";

/* Every effect here is optional: with "reduce motion" on, the controls still work and nothing moves. */
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/* ---------- magnetic buttons and velocity tilt ---------- */
const REACH = 46, PULL = 7, LEAN = 9;
type Tilt = { x: number; y: number; vx: number; vy: number; tx: number; ty: number };

/** One set of listeners for the page. `.btn` leans towards the mouse; `[data-tilt]` tips with the speed of the pointer or the scroll. */
export function useMotion() {
  useEffect(() => {
    const quiet = matchMedia("(prefers-reduced-motion: reduce)"), mouse = matchMedia("(hover: hover) and (pointer: fine)");
    const tilts = new Map<HTMLElement | SVGElement, Tilt>(), pulled = new Set<HTMLElement>();
    let frame = 0, last = { x: 0, y: 0, t: 0 }, scrolled = scrollY, scrolledAt = 0, point: { x: number; y: number } | null = null;

    const release = (b: HTMLElement) => { b.style.removeProperty("--mx"); b.style.removeProperty("--my"); pulled.delete(b); };
    const magnets = () => {
      if (!point) return;
      const { x, y } = point;
      point = null;
      for (const b of document.querySelectorAll<HTMLElement>(".btn")) {
        // Measure the resting place, not the one it was pulled to.
        const r = b.getBoundingClientRect(), s = getComputedStyle(b).translate.split(" ").map(parseFloat);
        const left = r.left - (s[0] || 0), top = r.top - (s[1] || 0);
        const dx = x - left - r.width / 2, dy = y - top - r.height / 2;
        const gap = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2));
        if (!r.width || gap > REACH || b.matches(":disabled")) { if (pulled.has(b)) release(b); continue; }
        const force = 1 - gap / REACH;
        b.style.setProperty("--mx", clamp(dx / (r.width / 2), 1) * PULL * force + "px");
        b.style.setProperty("--my", clamp(dy / (r.height / 2), 1) * PULL * force + "px");
        pulled.add(b);
      }
    };
    const step = () => {
      frame = 0;
      magnets();
      for (const [el, a] of tilts) {
        a.vx = (a.vx + (a.tx - a.x) * 0.12) * 0.8; a.vy = (a.vy + (a.ty - a.y) * 0.12) * 0.8;
        a.x += a.vx; a.y += a.vy; a.tx *= 0.86; a.ty *= 0.86;
        if (!el.isConnected || Math.abs(a.x) + Math.abs(a.y) + Math.abs(a.vx) + Math.abs(a.vy) + Math.abs(a.tx) + Math.abs(a.ty) < 0.05) { el.style.transform = ""; tilts.delete(el); }
        else el.style.transform = `perspective(700px) rotateX(${a.x.toFixed(2)}deg) rotateY(${a.y.toFixed(2)}deg)`;
      }
      if (tilts.size) wake();
    };
    const wake = () => { frame ||= requestAnimationFrame(step); };
    const push = (el: HTMLElement | SVGElement, x: number, y: number) => {
      const a = tilts.get(el) ?? { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
      a.tx = clamp(a.tx + x, LEAN); a.ty = clamp(a.ty + y, LEAN);
      tilts.set(el, a);
      wake();
    };
    const move = (e: PointerEvent) => {
      if (quiet.matches) return;
      const dt = e.timeStamp - last.t, vx = (e.clientX - last.x) / dt, vy = (e.clientY - last.y) / dt;
      const fresh = dt > 0 && dt < 80;
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      if (mouse.matches && e.pointerType === "mouse") { point = { x: e.clientX, y: e.clientY }; wake(); }
      const el = (e.target as Element).closest?.<HTMLElement>("[data-tilt]");
      if (el && fresh) push(el, -vy * 3, vx * 3);
    };
    const scroll = () => {
      const now = performance.now(), v = (scrollY - scrolled) / Math.max(8, now - scrolledAt), fresh = now - scrolledAt < 120;
      scrolled = scrollY;
      scrolledAt = now;
      if (!quiet.matches && fresh) document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => push(el, -v * 1.6, 0));
    };
    const leave = () => pulled.forEach(release);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("scroll", scroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      removeEventListener("scroll", scroll);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
}

/* ---------- pill that glides to the chosen option ---------- */
/** Put it last inside a positioned list. It sits behind the element that matches `to`. */
export function Glide({ to, on, as: Tag = "i" }: { to: string; on: unknown; as?: "i" | "li" }) {
  const ref = useRef<HTMLElement>(null);
  const place = useCallback(() => {
    const pill = ref.current, el = pill?.parentElement?.querySelector<HTMLElement>(to);
    if (!pill) return;
    if (!el?.offsetWidth) { pill.style.opacity = "0"; delete pill.dataset.placed; return; }
    Object.assign(pill.style, { opacity: "1", width: el.offsetWidth + "px", height: el.offsetHeight + "px", transform: `translate(${el.offsetLeft}px,${el.offsetTop}px)` });
    // The first position is simply set; only later ones glide.
    if (!pill.dataset.placed) { void pill.offsetWidth; pill.dataset.placed = ""; }
  }, [to]);
  useLayoutEffect(place, [place, on]);
  useEffect(() => {
    const o = new ResizeObserver(place);
    o.observe(ref.current!.parentElement!);
    return () => o.disconnect();
  }, [place]);
  return <Tag ref={ref as RefObject<never>} className="pill" aria-hidden="true" role={Tag === "li" ? "presentation" : undefined} />;
}

/* ---------- menus that open from what was pressed ---------- */
/** Opens upwards when there is no room below, and grows out of the trigger. */
export function useOrigin(open: boolean, menu: RefObject<HTMLElement | null>, trigger: RefObject<HTMLElement | null>, height: number) {
  useLayoutEffect(() => {
    const m = menu.current, from = trigger.current;
    if (!open || !m || !from) return;
    const r = from.getBoundingClientRect(), below = innerHeight - r.bottom, above = r.top - (document.getElementById("top")?.getBoundingClientRect().bottom ?? 0);
    m.dataset.up = String(below < height && above > below);
    m.style.setProperty("--ox", r.left + r.width / 2 - m.parentElement!.getBoundingClientRect().left - m.offsetLeft + "px");
  }, [open, menu, trigger, height]);
}

/* ---------- skeleton that hands over to the content ---------- */
export function Skeleton({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!, parent = el.parentElement!;
    return () => {
      const ghost = el.cloneNode(true) as HTMLElement;
      queueMicrotask(() => {
        if (el.isConnected || !parent.isConnected || calm()) return;
        ghost.classList.add("ghost");
        ghost.removeAttribute("role");
        ghost.setAttribute("aria-hidden", "true");
        parent.dataset.arrive = "";
        parent.append(ghost);
        setTimeout(() => { ghost.remove(); delete parent.dataset.arrive; }, 700);
      });
    };
  }, []);
  return (
    <div className="skel" role="status" ref={ref}><span className="sr">{label}</span>
      {[4, 2, 2].map((n, i) => <div key={i} aria-hidden="true"><b />{Array.from({ length: n }, (_, j) => <span key={j}><i /><i /></span>)}</div>)}
    </div>
  );
}

/* ---------- hold to confirm ---------- */
const HOLD = 1100;
/** For a step that can't be undone. Hold with a finger, the mouse, Enter or Space. Assistive technology, which can't hold, confirms with its normal click. */
export function HoldButton({ ready, busy, icon, onConfirm, children }: { ready: boolean; busy: boolean; icon: IconName; onConfirm: () => void; children: ReactNode }) {
  const { t } = useLang(), id = useId(), timer = useRef<ReturnType<typeof setTimeout>>(undefined), done = useRef(onConfirm);
  const [holding, setHolding] = useState(false);
  const [nudge, setNudge] = useState(0);
  done.current = onConfirm;
  const start = () => {
    if (!ready || busy || timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => { timer.current = undefined; setHolding(false); done.current(); }, HOLD);
  };
  const stop = () => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    setHolding(false);
    setNudge((n) => n + 1);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const key = (e: React.KeyboardEvent) => e.key === "Enter" || e.key === " ";
  return (
    <>
      <button type="button" className={"btn hold" + (holding ? " on" : "") + (busy ? " go" : "")} data-nudge={nudge ? nudge % 2 : undefined} disabled={busy} aria-busy={busy} aria-describedby={id}
        onPointerDown={(e) => e.button === 0 && start()} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (key(e) && ready) { e.preventDefault(); if (!e.repeat) start(); } }} onKeyUp={(e) => { if (key(e) && ready) { e.preventDefault(); stop(); } }}
        onClick={(e) => { if (!ready || e.detail === 0) onConfirm(); }}>
        <i className="fill" aria-hidden="true" /><Icon name={icon} />{children}<Progress on={busy} />
      </button>
      <span className="sr" id={id}>{t(["دکمه را حدود یک ثانیه نگه دارید.", "Press and hold for about a second."])}</span>
    </>
  );
}

/** The thin bar a button turns into while it waits. The server doesn't say how far it is, so the bar slows down and never claims to be finished. */
export const Progress = ({ on }: { on?: boolean }) => on ? <i className="prog" aria-hidden="true" /> : null;

/* ---------- search that opens out of its icon ---------- */
export function SearchExpand({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: Text }) {
  const { t } = useLang(), [open, setOpen] = useState(false), input = useRef<HTMLInputElement>(null), button = useRef<HTMLButtonElement>(null);
  const close = (focus: boolean) => { onChange(""); setOpen(false); if (focus) button.current?.focus(); };
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  return (
    <div className="seek" role="search" data-open={open}>
      <button type="button" ref={button} aria-expanded={open} aria-label={open ? t(["بستن جستجو", "Close search"]) : t(label)} onMouseDown={(e) => e.preventDefault()} onClick={() => (open ? close(true) : setOpen(true))}><Icon name={open ? "close" : "search"} /></button>
      <input ref={input} type="text" value={value} aria-label={t(label)} placeholder={t(label)} autoComplete="off" disabled={!open} onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); close(true); } }} onBlur={() => !value && setOpen(false)} />
    </div>
  );
}

/* ---------- liquid heart ---------- */
const WAVE = "M-48 0q6-3.500 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0V34H-48z";
/** A small thank-you at the very end. It stays on this screen; the server has no place for it, and the label says so. */
export function LiquidHeart() {
  const { t } = useLang(), id = useId(), [on, setOn] = useState(false);
  return (
    <div className="like">
      <button type="button" aria-pressed={on} aria-label={t(["پسندیدم", "I liked this"])} onClick={() => setOn(!on)}>
        <svg aria-hidden="true" viewBox="0 0 32 30" width="52" height="49">
          <clipPath id={id}><path d="M16 27.500C6 20 2.500 15.500 2.500 10A7.300 7.300 0 0 1 16 6.200 7.300 7.300 0 0 1 29.500 10c0 5.500-3.500 10-13.500 17.500z" /></clipPath>
          <g clipPath={`url(#${id})`}><path d="M0 0h32v30H0z" fill="#fbfdfc" /><g className="liquid"><path className="w2" d={WAVE} fill="#FFC801" /><path className="w1" d={WAVE} fill="#FF9932" /></g></g>
          <path d="M16 27.500C6 20 2.500 15.500 2.500 10A7.300 7.300 0 0 1 16 6.200 7.300 7.300 0 0 1 29.500 10c0 5.500-3.500 10-13.500 17.500z" fill="none" stroke="#172B36" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </button>
      <p role="status">{on ? <b>{t(["ممنون از شما!", "Thank you!"])}</b> : <b>{t(["این مسیر را پسندیدید؟", "Did you like this?"])}</b>}<small>{t(["فقط برای دلخوشی است و جایی فرستاده نمی شود.", "Just for fun. It isn’t sent anywhere."])}</small></p>
    </div>
  );
}
