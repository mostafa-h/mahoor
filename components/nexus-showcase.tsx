"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./nexus-showcase.css";

type Screen = { no: string; title: string; text: string; tone: "ink" | "teal" | "yellow" };
/** Every stage from 01 to 08 has pictures in public/nexus, so lines can be added, removed or moved freely. */
const SCREENS: Screen[] = [
  { no: "01", title: "Personal identity", text: "Answers save while you type, and errors slide out from under the field.", tone: "ink" },
  { no: "03", title: "Professional details", text: "One panel, two languages: the whole layout mirrors for Persian.", tone: "yellow" },
  { no: "04", title: "Financial profile", text: "Long questions become short choices with plain explanations.", tone: "teal" },
  { no: "06", title: "Online trading exam", text: "Fifteen questions, with progress always in sight.", tone: "ink" },
  { no: "07", title: "Documents", text: "Upload, check and replace each picture in place.", tone: "yellow" },
  { no: "08", title: "Final review", text: "Everything on one page, then hold to confirm.", tone: "teal" },
];

export function NexusShowcase({ screens = SCREENS, base = "/nexus" }: { screens?: Screen[]; base?: string }) {
  const box = useRef<HTMLElement>(null), [at, setAt] = useState(0), count = screens.length;

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect(), way = Math.min(0.9999, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))) * count;
      setAt(Math.floor(way));
      // How far the open screen is through its own stretch of scrolling: it keeps growing a little.
      el.style.setProperty("--part", (way % 1).toFixed(3));
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, [count]);

  const open = (i: number) => {
    const r = box.current!.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + ((i + 0.3) / count) * (r.height - innerHeight), behavior: "instant" });
  };

  return (
    <section ref={box} className="nxs" aria-label="NEXUS / ID" style={{ "--count": count } as CSSProperties}>
      <div className="nxs-stage">
        <nav className="nxs-list" aria-label="Screens">
          <p className="nxs-brand">NEXUS / ID</p>
          <ol>{screens.map((s, i) => <li key={s.no}><button type="button" aria-current={i === at || undefined} onClick={() => open(i)}><span>{s.no}</span>{s.title}</button></li>)}</ol>
        </nav>
        <ol className="nxs-strips">
          {screens.map((s, i) => (
            <li key={s.no} className={"nxs-" + s.tone} data-on={i === at} onClick={() => i !== at && open(i)}>
              <div className="nxs-slice"><b aria-hidden>{s.no}</b><img src={`${base}/${s.no}-page.webp`} alt="" width={1440} height={900} /></div>
              <div className="nxs-pop" aria-hidden={i !== at}>
                <img className="nxs-desktop" src={`${base}/${s.no}-desktop.webp`} alt={`${s.title}, on a computer in English`} />
                <img className="nxs-phone" src={`${base}/${s.no}-phone.webp`} alt={`${s.title}, on a phone in Persian`} />
              </div>
              <div className="nxs-name" aria-hidden={i !== at}><h3>{s.title}</h3><p>{s.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
