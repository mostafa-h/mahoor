"use client";
import { useRef, useState } from "react";
import { useApp } from "@/lib/app";
import { useLang } from "@/lib/i18n";
import { STAGES, type StageId } from "@/lib/stages";
import type { UserState } from "@/lib/types";

/** What the server has saved when a stage opens. It saves stages 1 and 2 together, and 3 and 4. */
const SAVED: Record<StageId, UserState> = {
  identity: "ProfileCreated", contact: "ProfileCreated", work: "UserInfo", finances: "UserInfo",
  agreements: "FinancialInfo", exam: "ContractSigned", documents: "Exam", review: "AuthorisationBranches",
};

/** Shown in demo builds only. Reaches every screen without filling in the whole form. */
export function DemoTools() {
  const { t, n } = useLang(), app = useApp(), box = useRef<HTMLDialogElement>(null), button = useRef<HTMLButtonElement>(null);
  const [sejam, setSejam] = useState("none");
  const [failExam, setFail] = useState(false);
  const mock = () => import("@/lib/mock/server");
  const run = (f: (m: Awaited<ReturnType<typeof mock>>) => void | Promise<void>) => async () => {
    await f(await mock());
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
  const samples = async (m: Awaited<ReturnType<typeof mock>>): Promise<Record<string, unknown>> => {
    const c = await import("@/lib/convert"), b = m.sampleBasic(), f = m.sampleFinancial(), finances = c.financesFrom(f);
    return { identity: c.identityFrom(b), contact: c.contactFrom(b), work: c.workFrom(f), finances: { ...finances, accounts: finances.accounts.map((a) => ({ ...a, _id: "" })) } };
  };
  const fill = async () => {
    const values = (await samples(await mock()))[app.place];
    box.current?.close();
    if (!values) return app.notify(t(["این صفحه داده نمونه ندارد.", "There is nothing to fill in on this screen."]));
    app.fillDraft(app.place, values);
  };
  const toStart = run((m) => { m.jumpTo("ProfileCreated"); app.updateSession({ status: false, claimedSpecialAccount: undefined }); });
  const toStage = (id: StageId) => run(async (m) => {
    m.jumpTo(SAVED[id]);
    if (SAVED[id] === "ProfileCreated") { m.patchUser({ claimedSpecialAccount: false }); app.updateSession({ status: false, claimedSpecialAccount: false }); }
    // The second half of a pair needs the first half, which only exists on this device.
    const first = ({ contact: "identity", finances: "work" } as const)[id as "contact"];
    if (first) app.setDraft(first, (await samples(m))[first]);
    app.setReady({ identity: id === "contact", work: id === "finances" });
  });
  const reopen = (patch: { enableExam?: boolean; enableUpload?: boolean }) => run((m) => { m.jumpTo("WaitingForConfirmation"); m.patchUser(patch); });
  const label = (id: StageId) => { const i = STAGES.findIndex((x) => x.id === id); return <><b>{n("0" + (i + 1))}</b>{t(STAGES[i].title)}</>; };
  return (
    <>
      <button type="button" ref={button} onClick={() => void open()}>{t(["ابزار نمایش", "Demo tools"])}</button>
      <dialog ref={box} className="demo" aria-label={t(["ابزار نمایش", "Demo tools"])}>
        <header><h2>{t(["ابزار نمایش", "Demo tools"])}</h2><button type="button" className="txt" onClick={() => box.current?.close()}>{t(["بستن", "Close"])}</button></header>
        {app.status === "in" ? <>
          <button type="button" className="btn" onClick={() => void fill()}>{t(["پر کردن این صفحه", "Fill in this screen"])}</button>
          <h3>{t(["رفتن به", "Go to"])}</h3>
          <div className="jumps">
            <button type="button" className="all" onClick={toStart}>{t(["شروع، پیش از مرحله ها", "Start, before the stages"])}</button>
            {STAGES.map((x) => <button key={x.id} type="button" onClick={toStage(x.id)}>{label(x.id)}</button>)}
            <button type="button" className="all" onClick={run((m) => m.jumpTo("WaitingForConfirmation"))}>{t(["سجام و پایان، پس از مرحله ها", "Sejam and the end, after the stages"])}</button>
          </div>
          <h3>{t(["بازگشایی شده توسط کارشناس", "Reopened by staff"])}</h3>
          <div className="jumps">
            <button type="button" onClick={reopen({ enableExam: true })}>{label("exam")}</button>
            <button type="button" onClick={reopen({ enableUpload: true })}>{label("documents")}</button>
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
