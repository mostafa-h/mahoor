"use client";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { useLang } from "@/lib/i18n";

/* Two instrument scales in the page margins. Both are decoration: the browser's scroll bar and the stage list say the same to everyone. */
const STEP = 80; // pixels between two numbers, ten ticks apart

function Scale({ root, side, marks }: { root: RefObject<HTMLDivElement | null>; side: "left" | "right"; marks: string[] }) {
  return (
    <div className="gauge" data-side={side} ref={root} aria-hidden="true">
      <div className="window"><div className="strip" style={{ height: (marks.length - 1) * STEP + 2 }}>{marks.map((m, i) => <span key={i} style={{ top: i * STEP }}>{m}</span>)}</div></div>
      {side === "left" && <i className="needle" />}<b />
      <svg width="11" height="14" viewBox="0 0 11 14"><path d="M1.500 1.500 9.500 7l-8 5.500z" /></svg>
    </div>
  );
}
/** `at` counts in numbers on the scale: 2.5 is halfway between the third and the fourth. */
function turn(root: HTMLDivElement, at: number, text: string) {
  const strip = root.querySelector<HTMLElement>(".strip")!;
  strip.style.transform = `translateY(${(-at * STEP).toFixed(1)}px)`;
  root.querySelector("b")!.textContent = text;
  // The large number takes the place of a small one that comes too close.
  [...strip.children].forEach((e, i) => { (e as HTMLElement).style.opacity = Math.abs(i - at) < 0.28 ? "0" : ""; });
}
function useLight(root: RefObject<HTMLDivElement | null>, ms: number) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return () => {
    root.current!.dataset.live = "";
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { delete root.current?.dataset.live; }, ms);
  };
}

/** How far the page is scrolled. Hidden when everything fits on the screen. */
export function ScrollGauge() {
  const { n } = useLang(), root = useRef<HTMLDivElement>(null), light = useLight(root, 350);
  useLayoutEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const page = document.documentElement, max = page.scrollHeight - innerHeight, at = max > 4 ? Math.max(0, Math.min(1, scrollY / max)) : 0;
      root.current!.dataset.off = String(max <= 4);
      turn(root.current!, at * 10, n(Math.round(at * 100)));
    };
    const later = () => { frame ||= requestAnimationFrame(draw); };
    const scroll = () => { light(); later(); };
    const size = new ResizeObserver(later);
    size.observe(document.body);
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("resize", later);
    draw();
    return () => { cancelAnimationFrame(frame); size.disconnect(); removeEventListener("scroll", scroll); removeEventListener("resize", later); };
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Scale root={root} side="right" marks={Array.from({ length: 11 }, (_, i) => n(i * 10))} />;
}

/** The stage the customer is in: 0 before the first one, 8 at the end. */
export function StageGauge({ stage }: { stage: number }) {
  const { n } = useLang(), root = useRef<HTMLDivElement>(null), light = useLight(root, 1100), last = useRef(stage);
  useLayoutEffect(() => {
    turn(root.current!, stage, n("0" + stage));
    if (last.current !== stage) light();
    last.current = stage;
  }, [stage, n]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Scale root={root} side="left" marks={Array.from({ length: 9 }, (_, i) => n("0" + i))} />;
}

/** Patterns on the steel behind the panels. */
export const Ornaments = () => <div className="orn" aria-hidden="true"><i className="o-dots" /><i className="o-dots low" /><i className="o-lines" /><i className="o-holes" /></div>;
