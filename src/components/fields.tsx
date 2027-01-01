"use client";
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { get as pick, useController, useFormContext } from "react-hook-form";
import { column, DAY_MS, daysIn, fromParts, monthName, ms, partsOf, readDay, showDay, toDay, today, WEEK, type Day } from "@/lib/dates";
import { toLatin, useLang, type Text } from "@/lib/i18n";
import type { Option } from "@/lib/options";
import { errorText } from "@/lib/rules";
import { Icon, type IconName } from "./art";
import { Glide, useOrigin } from "./motion";

export type FormInfo = { labels: Map<string, Text>; locked: (name: string) => boolean };
export const FormInfoContext = createContext<FormInfo>({ labels: new Map(), locked: () => false });

type Base = { name: string; label: Text; help?: Text; optional?: boolean; wide?: boolean; disabled?: boolean };

export function Note({ kind = "info", children, role }: { kind?: "info" | "good" | "warn" | "stop"; children: ReactNode; role?: string }) {
  return <div className={"msg " + kind} role={role}><Icon name={kind === "good" ? "ok" : kind === "stop" ? "warn" : "info"} size={20} /><div>{children}</div></div>;
}
export const Group = ({ title, half, children }: { title?: Text; half?: boolean; children: ReactNode }) => {
  const { t } = useLang(), id = useId();
  return <section className={"group" + (half ? " half" : "")} aria-labelledby={title && id}>{title && <h2 id={id}>{t(title)}</h2>}<div className="fields">{children}</div></section>;
};

/* An error line that appears while the mouse is down moves the page, and the click then misses its button. So leaving a field counts once the press is over. */
let pressed = false;
if (typeof window !== "undefined") {
  addEventListener("pointerdown", () => { pressed = true; }, true);
  for (const e of ["pointerup", "pointercancel"]) addEventListener(e, () => { pressed = false; }, true);
}
const afterPress = (f: () => void) => {
  if (!pressed) return f();
  const go = () => { removeEventListener("pointerup", go); removeEventListener("pointercancel", go); setTimeout(f); };
  addEventListener("pointerup", go);
  addEventListener("pointercancel", go);
};

function useField({ name, label, disabled, optional }: Base) {
  const info = useContext(FormInfoContext), { control } = useFormContext(), { t } = useLang();
  info.labels.set(name, label);
  const { field: raw, formState } = useController({ name, control });
  const field = { ...raw, onBlur: () => afterPress(raw.onBlur) };
  const error = pick(formState.errors, name) as { message?: string } | undefined;
  const id = name.replace(/\./g, "-"), locked = info.locked(name);
  return {
    field, id, off: disabled || locked, locked,
    error: error?.message ? t(errorText(error.message, t(label))) : "",
    caption: <>{t(label)}{optional && <span className="opt"> ({t(["اختیاری", "optional"])})</span>}</>,
    aria: { "aria-describedby": `${id}-h ${id}-e`, "aria-invalid": error ? true : undefined } as const,
  };
}
const Help = ({ id, text, locked }: { id: string; text?: Text; locked?: boolean }) => {
  const { t } = useLang();
  return text || locked ? <p className="help" id={id + "-h"}>{locked ? t(["دریافت شده از سجام، قابل تغییر نیست", "Received from Sejam, can’t be changed here"]) : t(text!)}</p> : null;
};
/** Slides out from under the field. The old text stays until it has slid back. */
export function ErrorLine({ id, text, role }: { id: string; text: string; role?: string }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (text) return setShown(text);
    const timer = setTimeout(() => setShown(""), 320);
    return () => clearTimeout(timer);
  }, [text]);
  return <div className="slip" data-on={!!text}><div><p className="err" id={id + "-e"} role={role} style={text || shown ? undefined : { visibility: "hidden" }}><Icon name="warn" size={20} /><span>{text || shown}</span></p></div></div>;
}
const cls = (wide?: boolean, bad?: string, more = "") => `f ${wide ? "wide" : ""} ${bad ? "bad" : ""} ${more}`;

export function TextField(p: Base & { icon?: IconName; numeric?: boolean; money?: Text; ltr?: boolean; type?: "text" | "password" | "email"; auto?: string; max?: number; placeholder?: Text }) {
  const f = useField(p), { t, n } = useLang(), value = String(f.field.value ?? "");
  const [show, setShow] = useState(false);
  return (
    <div className={cls(p.wide, f.error)}>
      <label htmlFor={f.id}>{f.caption}</label>
      <Help id={f.id} text={p.help} locked={f.locked} />
      <div className={"box" + (p.icon ? " i" : "") + (p.type === "password" ? " pw" : "")}>
        {p.icon && <Icon name={p.icon} />}
        <input className={"in" + (p.numeric || p.ltr ? " ltr" : "")} id={f.id} ref={f.field.ref} name={p.name} value={value} disabled={f.off} maxLength={p.max}
          type={p.type === "password" && show ? "text" : (p.type ?? "text")} inputMode={p.numeric ? "numeric" : undefined} autoComplete={p.auto ?? "off"} autoCapitalize={p.type ? "none" : undefined} placeholder={p.placeholder && t(p.placeholder)}
          onBlur={f.field.onBlur} onChange={(e) => f.field.onChange(p.numeric ? toLatin(e.target.value).replace(/[\s,٬]/g, "") : e.target.value)} {...f.aria} />
        {p.type === "password" && <button type="button" className="txt peek" onClick={() => setShow(!show)} aria-pressed={show}>{show ? t(["پنهان", "Hide"]) : t(["نمایش", "Show"])}</button>}
      </div>
      {p.money && /^\d{4,}$/.test(value) && <p className="help">{n(BigInt(value).toLocaleString("en"))} {t(p.money)}</p>}
      <ErrorLine id={f.id} text={f.error} />
    </div>
  );
}

export function ChoiceField(p: Base & { options: Option[] }) {
  const f = useField(p), { t } = useLang();
  return (
    <fieldset className={cls(p.wide, f.error)} id={f.id} aria-describedby={`${f.id}-h ${f.id}-e`} disabled={f.off}>
      <legend className="lab">{f.caption}</legend>
      <Help id={f.id} text={p.help} locked={f.locked} />
      <div className="choices">
        {p.options.map(([value, label, note], i) => (
          <label className="ch" key={value}>
            <input type="radio" name={p.name} value={value} ref={i === 0 ? f.field.ref : undefined} checked={f.field.value === value} onChange={() => f.field.onChange(value)} onBlur={f.field.onBlur} />
            <span>{t(label)}{note && <small>{t(note)}</small>}</span>
          </label>
        ))}
        <Glide to=":checked" dot on={f.field.value} />
      </div>
      <ErrorLine id={f.id} text={f.error} />
    </fieldset>
  );
}

/** A yes/no switch. */
export function CheckField(p: Base) {
  const f = useField(p);
  return (
    <div className={cls(p.wide, f.error)}>
      <label className="ch"><input type="checkbox" role="switch" className="sw" ref={f.field.ref} id={f.id} checked={!!f.field.value} disabled={f.off} onChange={(e) => f.field.onChange(e.target.checked)} onBlur={f.field.onBlur} {...f.aria} /><span>{f.caption}</span></label>
      <Help id={f.id} text={p.help} /><ErrorLine id={f.id} text={f.error} />
    </div>
  );
}

export function SelectField(p: Base & { options: Option[] }) {
  const f = useField(p), { t } = useLang();
  return (
    <div className={cls(p.wide, f.error)}>
      <label htmlFor={f.id}>{f.caption}</label>
      <Help id={f.id} text={p.help} locked={f.locked} />
      <select className="in" id={f.id} ref={f.field.ref} value={String(f.field.value ?? "")} disabled={f.off} onChange={(e) => f.field.onChange(e.target.value)} onBlur={f.field.onBlur} {...f.aria}>
        <option value="">{t(["انتخاب کنید", "Choose"])}</option>
        {p.options.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}
      </select>
      <ErrorLine id={f.id} text={f.error} />
    </div>
  );
}

/* ---------- a searchable list from the server ---------- */
type Item = { id: number } & Record<string, unknown>;
export const fold = (s: string) => toLatin(s).replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").toLowerCase().trim();
const SHOWN = 60;

export function ListField(p: Base & { load: () => Promise<Item[]>; show?: "name" | "title"; many?: boolean; onPick?: () => void }) {
  const f = useField(p), { t, n } = useLang(), key = p.show ?? "name", listId = useId();
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const ul = useRef<HTMLUListElement>(null), box = useRef<HTMLDivElement>(null);
  const chosen: Item[] = p.many ? ((f.field.value as Item[]) || []) : f.field.value ? [f.field.value as Item] : [];
  const open = query !== null;
  useOrigin(open, ul, box, 260);

  const fetchItems = () => {
    setFailed(false);
    p.load().then(setItems, () => setFailed(true));
  };
  useEffect(() => {
    if (open && !items) fetchItems();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const hits = useMemo(() => {
    const q = fold(query ?? "");
    return (items ?? []).filter((x) => fold(String(x[key])).includes(q) && !(p.many && chosen.some((c) => c.id === x.id)));
  }, [items, query, chosen, key, p.many]);
  useEffect(() => {
    ul.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (x: Item) => {
    f.field.onChange(p.many ? [...chosen, x] : x);
    setQuery(p.many ? "" : null);
    setActive(0);
    p.onPick?.();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setQuery("");
      setActive((i) => Math.max(0, Math.min(Math.min(hits.length, SHOWN) - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (hits[active]) choose(hits[active]);
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      setQuery(null);
    }
  };
  return (
    <div className={cls(p.wide, f.error)}>
      <label htmlFor={f.id}>{f.caption}</label>
      <Help id={f.id} text={p.help} locked={f.locked} />
      {p.many && chosen.length > 0 && (
        <ul className="chips">{chosen.map((c) => <li key={c.id}>{String(c[key])}<button type="button" onClick={() => f.field.onChange(chosen.filter((x) => x.id !== c.id))} aria-label={t(["حذف", "Remove"]) + " " + String(c[key])}>×</button></li>)}</ul>
      )}
      <div className="combo" ref={box}>
        <input className="in pick" id={f.id} ref={f.field.ref} role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={open && hits[active] ? `${listId}-${active}` : undefined} autoComplete="off" disabled={f.off}
          value={query ?? (p.many ? "" : String(chosen[0]?.[key] ?? ""))} placeholder={t(["بنویسید یا انتخاب کنید", "Type or choose"])}
          onClick={() => !open && setQuery("")} onChange={(e) => { setQuery(e.target.value); setActive(0); }} onKeyDown={onKey} onBlur={() => { setQuery(null); f.field.onBlur(); }} {...f.aria} />
        <ul id={listId} ref={ul} role="listbox" aria-label={t(p.label)} hidden={!open}>
          {hits.slice(0, SHOWN).map((x, i) => (
            <li key={x.id} id={`${listId}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); choose(x); }}>{String(x[key])}</li>
          ))}
          {hits.length > SHOWN && <li className="quietline" role="presentation">{t([`${n(hits.length - SHOWN)} مورد دیگر، برای یافتن بنویسید`, `${hits.length - SHOWN} more, type to find them`])}</li>}
          {items && !hits.length && <li className="quietline" role="presentation">{t(["موردی پیدا نشد", "Nothing found"])}</li>}
          {!items && !failed && <li className="quietline" role="presentation">{t(["در حال دریافت…", "Loading…"])}</li>}
          {failed && <li className="quietline" role="presentation" onMouseDown={(e) => { e.preventDefault(); fetchItems(); }}>{t(["فهرست دریافت نشد. برای تلاش دوباره اینجا بزنید.", "The list didn’t load. Tap here to try again."])}</li>}
        </ul>
      </div>
      <ErrorLine id={f.id} text={f.error} />
    </div>
  );
}

/* ---------- date ---------- */
export function DateField(p: Base & { past?: boolean }) {
  const f = useField(p), { lang, t } = useLang(), value = String(f.field.value ?? "");
  const [text, setText] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const shown = text ?? (/^\d{4}-\d\d-\d\d$/.test(value) ? showDay(value, lang) : value);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const close = () => { setOpen(false); button.current?.focus(); };
  return (
    <div className={cls(p.wide, f.error)}>
      <label htmlFor={f.id}>{f.caption}</label>
      <Help id={f.id} locked={f.locked} text={p.help ?? ["سال/ماه/روز، نمونه: ۱۳۷۰/۰۲/۲۵", "Year/month/day, for example 1991/05/15"]} />
      <div className="date" ref={box}>
        <input className="in ltr" id={f.id} ref={f.field.ref} inputMode="numeric" autoComplete="off" value={shown} disabled={f.off}
          onChange={(e) => { setText(e.target.value); f.field.onChange(e.target.value.trim() ? (readDay(e.target.value, lang) ?? e.target.value) : ""); }} onBlur={() => { setText(null); f.field.onBlur(); }} {...f.aria} />
        <button type="button" ref={button} disabled={f.off} aria-expanded={open} aria-label={t(["باز کردن تقویم", "Open calendar"]) + ", " + t(p.label)} onClick={() => setOpen(!open)}><Icon name="cal" /></button>
        {open && <Calendar from={button} value={value} past={p.past} onClose={close} onPick={(d) => { setText(null); f.field.onChange(d); close(); }} />}
      </div>
      <ErrorLine id={f.id} text={f.error} />
    </div>
  );
}

function Calendar({ from, value, past, onPick, onClose }: { from: RefObject<HTMLElement | null>; value: string; past?: boolean; onPick: (d: Day) => void; onClose: () => void }) {
  const { lang, t, n } = useLang(), now = today();
  const [at, setAt] = useState<Day>(/^\d{4}-\d\d-\d\d$/.test(value) ? value : now);
  const table = useRef<HTMLTableElement>(null), box = useRef<HTMLDivElement>(null), move = useRef(true);
  useOrigin(true, box, from, 350);
  useEffect(() => {
    if (move.current) table.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    move.current = false;
  }, [at]);
  const { y, m, d } = partsOf(at, lang), len = daysIn(y, m, lang), lead = column(fromParts({ y, m, d: 1 }, lang)!, lang), year = partsOf(now, lang).y;
  const go = (yy: number, mm: number) => { const k = fromParts({ y: yy, m: mm, d: Math.min(d, daysIn(yy, mm, lang)) }, lang)!; setAt(past && k > now ? now : k); };
  const years = Array.from({ length: past ? 111 : 131 }, (_, i) => year + (past ? 0 : 20) - i);
  const cells: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: len }, (_, i) => i + 1)];
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); return onClose(); }
    if (!(e.target as HTMLElement).dataset.day) return;
    const side = lang === "fa" ? -1 : 1, step = { ArrowLeft: -side, ArrowRight: side, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = toDay(ms(at) + step * DAY_MS);
    if (past && next > now) return;
    move.current = true;
    setAt(next);
  };
  return (
    <div className="cal" ref={box} role="dialog" aria-label={t(["تقویم", "Calendar"])} onKeyDown={onKey}>
      <div className="row">
        <select className="in" aria-label={t(["ماه", "Month"])} value={m} onChange={(e) => go(y, +e.target.value)}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{monthName(i + 1, lang)}</option>)}</select>
        <select className="in" aria-label={t(["سال", "Year"])} value={y} onChange={(e) => go(+e.target.value, m)}>{years.map((x) => <option key={x} value={x}>{n(x)}</option>)}</select>
      </div>
      <table ref={table}>
        <thead><tr>{WEEK[lang].map((w) => <th key={w} scope="col">{w}</th>)}</tr></thead>
        <tbody>
          {Array.from({ length: Math.ceil(cells.length / 7) }, (_, r) => (
            <tr key={r}>{Array.from({ length: 7 }, (_, c) => {
              const x = cells[r * 7 + c], day = x && fromParts({ y, m, d: x }, lang);
              return <td key={c}>{day && <button type="button" data-day={day} tabIndex={day === at ? 0 : -1} className={day === now ? "today" : ""} aria-pressed={day === value} disabled={past && day > now} onClick={() => onPick(day)}>{n(x)}</button>}</td>;
            })}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
