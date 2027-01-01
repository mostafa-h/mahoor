"use client";
import { useRef, useState } from "react";
import { useApp } from "@/lib/app";
import { useLang, type Text } from "@/lib/i18n";
import type { UserState } from "@/lib/types";

const JUMPS: [UserState, Text][] = [
  ["ProfileCreated", ["شروع", "Start"]], ["UserInfo", ["سابقه شغلی", "Professional details"]], ["FinancialInfo", ["قراردادها", "Agreements"]], ["ContractSigned", ["آزمون", "Exam"]],
  ["Exam", ["مدارک", "Documents"]], ["AuthorisationBranches", ["بازبینی نهایی", "Final review"]], ["WaitingForConfirmation", ["سجام و پایان", "Sejam and the end"]],
];

/** Shown in demo builds only. Reaches every screen without filling in the whole form. */
export function DemoTools() {
  const { t, n } = useLang(), app = useApp(), box = useRef<HTMLDialogElement>(null), button = useRef<HTMLButtonElement>(null);
  const [sejam, setSejam] = useState("none");
  const [failExam, setFail] = useState(false);
  const mock = () => import("@/lib/mock/server");
  const run = (f: (m: Awaited<ReturnType<typeof mock>>) => void) => async () => {
    f(await mock());
    box.current?.close();
    if (app.status === "in") await app.reload().catch((e) => { const m = app.fail(e); if (m) app.notify(m, "stop"); });
  };
  const open = async () => {
    const s = (await mock()).settings();
    setSejam(s.sejam);
    setFail(s.failExam);
    const d = box.current!, from = button.current!.getBoundingClientRect();
    d.showModal();
    const r = { left: (innerWidth - d.offsetWidth) / 2, top: (innerHeight - d.offsetHeight) / 2 };
    d.style.setProperty("--ox", from.left + from.width / 2 - r.left + "px");
    d.style.setProperty("--oy", from.top + from.height / 2 - r.top + "px");
  };
  const fill = async () => {
    const m = await mock(), c = await import("@/lib/convert"), b = m.sampleBasic(), f = m.sampleFinancial();
    const values = { identity: c.identityFrom(b), contact: c.contactFrom(b), work: c.workFrom(f), finances: { ...c.financesFrom(f), accounts: c.financesFrom(f).accounts.map((a) => ({ ...a, _id: "" })) } }[app.place as string];
    box.current?.close();
    if (!values) return app.notify(t(["این صفحه داده نمونه ندارد.", "There is nothing to fill in on this screen."]));
    app.fillDraft(app.place, values);
  };
  return (
    <>
      <button type="button" ref={button} onClick={() => void open()}>{t(["ابزار نمایش", "Demo tools"])}</button>
      <dialog ref={box} className="demo" aria-label={t(["ابزار نمایش", "Demo tools"])}>
        <header><h2>{t(["ابزار نمایش", "Demo tools"])}</h2><button type="button" className="txt" onClick={() => box.current?.close()}>{t(["بستن", "Close"])}</button></header>
        {app.status === "in" ? <>
          <button type="button" className="btn" onClick={() => void fill()}>{t(["پر کردن این صفحه", "Fill in this screen"])}</button>
          <h3>{t(["رفتن به", "Go to"])}</h3>
          <div className="jumps">
            {JUMPS.map(([s, l], i) => <button key={s} type="button" onClick={run((m) => { m.jumpTo(s); if (s === "ProfileCreated") app.updateSession({ status: false, claimedSpecialAccount: undefined }); })}><b>{n(i + 1)}</b>{t(l)}</button>)}
            <button type="button" onClick={run((m) => { m.jumpTo("WaitingForConfirmation"); m.patchUser({ enableExam: true }); })}><b>{n(JUMPS.length + 1)}</b>{t(["آزمون دوباره", "Exam reopened by staff"])}</button>
            <button type="button" onClick={run((m) => { m.jumpTo("WaitingForConfirmation"); m.patchUser({ enableUpload: true }); })}><b>{n(JUMPS.length + 2)}</b>{t(["بارگذاری دوباره", "Upload reopened by staff"])}</button>
          </div>
        </> : <p>{t(["برای رفتن به صفحه ها اول وارد شوید.", "Sign in first to jump between screens."])}</p>}
        <h3>{t(["رفتار سرور", "Server behaviour"])}</h3>
        <label className="f"><span className="lab">{t(["وضعیت سجام، پس از ورود دوباره", "Sejam status, after you sign in again"])}</span>
          <select className="in" value={sejam} onChange={async (e) => { const v = e.target.value as "none"; setSejam(v); (await mock()).setSettings({ sejam: v }); }}>
            <option value="none">{t(["ثبت نام نشده", "Not registered"])}</option><option value="registered">{t(["ثبت نام شده", "Registered"])}</option><option value="failed">{t(["پاسخ نمی دهد", "Not responding"])}</option>
          </select></label>
        <label className="ch"><input type="checkbox" role="switch" className="sw" checked={failExam} onChange={async (e) => { setFail(e.target.checked); (await mock()).setSettings({ failExam: e.target.checked }); }} /><span>{t(["آزمون رد شود", "Fail the exam"])}</span></label>
        <div className="acts"><button type="button" className="txt" onClick={async () => { (await mock()).expireSession(); box.current?.close(); app.notify(t(["درخواست بعدی با پایان نشست روبرو می شود.", "The next request will end the session."])); }}>{t(["پایان دادن به نشست", "End the session"])}</button>
          <button type="button" className="txt" onClick={async () => { (await mock()).resetMock(); box.current?.close(); await app.signOut(); }}>{t(["شروع از صفر", "Reset everything"])}</button></div>
      </dialog>
    </>
  );
}
