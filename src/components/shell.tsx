"use client";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useApp } from "@/lib/app";
import { isTauri, MOCK } from "@/lib/config";
import { useLang, type Text } from "@/lib/i18n";
import { STAGES, stageIndex, stageStatus } from "@/lib/stages";
import { Arrow, Drawing, Hazard, Icon, Mark, Orb, type DrawingName } from "./art";
import { watchStacks } from "@/lib/stack";
import { DemoTools } from "./demo";
import { ScrollGauge, StageGauge } from "./gauge";
import { Glide, Progress, Skeleton, useMotion } from "./motion";

const SYSTEM: Text = ["سامانه هویت دیجیتال", "Digital identity system"];
const two = (i: number) => String(i).padStart(2, "0");
const Logo = () => <>NEXUS <i>/</i> ID</>;

function useStages() {
  const { profile, session, ready, place } = useApp();
  const finished = place === "sejam" || place === "done";
  return STAGES.map((s) => ({
    ...s,
    now: s.id === place,
    state: s.id === place ? "now" : finished ? "done" : profile && session ? (stageStatus(s.id, profile, session, ready) === "done" ? "done" : "") : "",
  }));
}

export function Shell({ children }: { children: ReactNode }) {
  const { t, n, lang, setLang } = useLang(), app = useApp(), stages = useStages();
  const [menu, setMenu] = useState(false);
  const at = stageIndex(app.place), signedIn = app.status === "in";
  const saves = {
    idle: ["اتصال امن", "Secure"], saving: ["در حال ذخیره", "Saving"], saved: ["ذخیره شد", "Saved"], error: ["ذخیره نشد", "Not saved"],
  } satisfies Record<typeof app.save, Text>;
  useEffect(() => setMenu(false), [app.place]);
  useMotion();
  useLayoutEffect(watchStacks, []);
  return (
    <>
      <a className="skip" href="#main">{t(["رفتن به محتوا", "Skip to content"])}</a>
      {signedIn && <StageGauge stage={at >= 0 ? at + 1 : app.place === "start" ? 0 : STAGES.length} />}<ScrollGauge />
      <div className="shell">
        <aside id="side">
          <div className="brand"><Mark /><div><b dir="ltr"><Logo /></b><p className="mono up">{t(SYSTEM)}</p></div>
            {signedIn && <button type="button" className="menu" aria-expanded={menu} aria-controls="steps" onClick={() => setMenu(!menu)}>{t(["مراحل", "Stages"])}</button>}
          </div>
          <div className="dash only" />
          <p className="mono up tag3 only">{t(["ثبت نام.", "Register."])}<br />{t(["تایید.", "Verify."])}<br />{t(["دسترسی بیشتر.", "Access more."])}</p>
          <div className="dash y only" />
          {signedIn && (
            <nav aria-label={t(["مراحل ثبت نام", "Registration stages"])}>
              <ol className={"steps" + (menu ? " show" : "")} id="steps">
                {stages.map((s, i) => (
                  <li key={s.id} data-s={s.state}>
                    <button type="button" disabled={!s.now && !app.can(s.id)} aria-current={s.now ? "step" : undefined} onClick={() => app.open(s.id)}>
                      <b aria-hidden="true">{n(two(i + 1))}</b><span>{t(s.title)}{s.state === "done" && <span className="sr"> ({t(["کامل شده", "complete"])})</span>}</span>
                    </button>
                  </li>
                ))}
                <Glide as="li" to="[data-s=now]" on={app.place + menu} />
              </ol>
            </nav>
          )}
          <Orb /><div className="dash only" />
          <p className="mono up only">{t(["سامانه پیشرفته هویت", "Advanced identity platform"])}<br />{n("v1.0")}</p>
          <div className="only base"><Hazard n={4} /><i aria-hidden="true" /></div>
          <i className="o-dots" aria-hidden="true" /><i className="bars" aria-hidden="true" />
        </aside>
        <div className="frame"><i className="o-dots" aria-hidden="true" /><i className="bars" aria-hidden="true" /><div className="panel">
          <header id="top">
            <span className="lg" dir="ltr"><Mark /><span><Logo /></span></span>
            {signedIn ? <div className="segs" aria-hidden="true">{stages.map((s) => <i key={s.id} className={s.state ? "s-" + s.state : ""} />)}</div> : <span className="grow" />}
            {signedIn && <span className="count" style={at < 0 ? { visibility: "hidden" } : undefined}><span className="sr">{t(["مرحله", "Stage"])} </span>{n(two(Math.max(0, at) + 1))} / {n("08")}</span>}
            {signedIn && <span className="save" data-s={app.save} role="status"><Icon name={app.save === "error" ? "warn" : "lock"} size={20} /><span className="words">{Object.entries(saves).map(([k, v]) => <span key={k} data-on={k === app.save}>{t(v)}</span>)}</span></span>}
            <button type="button" className="txt" lang={lang === "fa" ? "en" : "fa"} onClick={() => setLang(lang === "fa" ? "en" : "fa")}>{lang === "fa" ? "English" : "فارسی"}</button>
          </header>
          {children}
        </div></div>
      </div>
      <footer id="foot"><div>
        <Mark /><span className="mono up"><span dir="ltr">NEXUS / ID</span> — {t(SYSTEM)}</span><span className="sp" />
        {MOCK && <><span className="mono up dot">{t(["حالت نمایشی، داده ها واقعی نیستند", "Demo mode, nothing here is real"])}</span><span className="sp" /><DemoTools /></>}
        {signedIn && <button type="button" onClick={() => void app.signOut()}>{t(["خروج", "Sign out"])}</button>}
        <Hazard n={3} />
      </div></footer>
      <div id="toast" role="status" aria-live="polite">{app.toast && <div className={app.toast.kind}><Icon name={app.toast.kind === "good" ? "ok" : "warn"} size={20} /><span>{app.toast.text}</span></div>}</div>
    </>
  );
}

/** The left column with the large number, and the content next to it. */
export function Screen({ tag, no, title, lead, art, states, caption, children, bar }: { tag: Text; no?: number; title: Text; lead: Text; art: DrawingName; states?: string[]; caption?: Text; children: ReactNode; bar?: ReactNode }) {
  const { t, n } = useLang(), h1 = useRef<HTMLHeadingElement>(null), first = useRef(true);
  useEffect(() => {
    // Move screen readers and keyboards to the new stage, but not when the app first opens.
    if (document.activeElement === document.body && first.current && performance.now() < 4000) { first.current = false; return; }
    window.scrollTo(0, 0);
    h1.current?.focus({ preventScroll: true });
  }, []);
  return (
    <>
      <main id="main">
        <div className="stage">
          <div className="id"><div>
            <p><span className="phase up">{t(tag)}{no ? " " + n(two(no)) : ""}</span></p>
            {no ? <p className="no" aria-hidden="true">{n(two(no))}</p> : <p className="gap" />}
            <h1 ref={h1} tabIndex={-1}>{t(title)}</h1>
            <p className="lead">{t(lead)}</p>
            <i className="rest" aria-hidden="true" />
            <p className="mono up pd">{t(caption ?? ["داده های پرونده", "Profile data"])}</p>
            <Drawing name={art} states={states} />
          </div></div>
          <div className="form">{children}</div>
        </div>
      </main>
      {bar && <div id="bar"><div className="bar">{bar}</div></div>}
    </>
  );
}

export function StageScreen({ children, bar }: { children: ReactNode; bar?: ReactNode }) {
  const { place } = useApp(), stages = useStages(), i = stageIndex(place), s = STAGES[i];
  return <Screen tag={["مرحله", "Phase"]} no={i + 1} title={s.title} lead={s.lead} art={s.art} states={stages.map((x) => x.state)} caption={i === 7 ? ["گام پایانی", "Final step"] : undefined} bar={bar}>{children}</Screen>;
}

export function Button({ busy, children, icon, ...p }: { busy?: boolean; icon?: "shield" } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { t } = useLang();
  return <button type="button" {...p} className={"btn" + (busy ? " go" : "")} disabled={busy || p.disabled} aria-busy={busy}>{icon && <Icon name={icon} />}{children}{busy && <span className="sr">{t(["کمی صبر کنید", "Please wait"])}</span>}<Arrow /><Progress on={busy} /></button>;
}
export function Back({ children, onClick }: { children?: ReactNode; onClick?: () => void }) {
  const { t } = useLang(), app = useApp(), i = stageIndex(app.place);
  const before = i > 0 ? STAGES[i - 1].id : "start";
  if (!onClick && !app.fixing && !app.can(before)) return null;
  return <button type="button" className="quiet" onClick={onClick ?? (() => (app.fixing ? app.open("review") : app.open(before)))}><Arrow />{children ?? (app.fixing ? t(["بازگشت به بازبینی", "Back to review"]) : t(["مرحله قبل", "Back"]))}</button>;
}

/** Opens in the customer's own browser, also from the desktop app. */
export function External({ href, className = "txt", children }: { href: string; className?: string; children: ReactNode }) {
  const go = (e: MouseEvent) => {
    if (!isTauri()) return;
    e.preventDefault();
    void import("@tauri-apps/plugin-opener").then((m) => m.openUrl(href));
  };
  return <a className={className} href={href} target="_blank" rel="noreferrer" onClick={go}>{children}<Icon name="out" size={18} /></a>;
}

export function Loading({ error, retry }: { error?: string; retry: () => void }) {
  const { t } = useLang();
  if (error !== undefined) return <div className="msg stop" role="alert"><Icon name="warn" /><div><b>{error || t(["اطلاعات دریافت نشد", "The information didn’t load"])}</b><button type="button" className="txt" onClick={retry}>{t(["تلاش دوباره", "Try again"])}</button></div></div>;
  return <Skeleton label={t(["در حال دریافت اطلاعات", "Loading"])} />;
}
