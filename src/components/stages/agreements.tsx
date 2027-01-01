"use client";
import { useState, type ComponentType } from "react";
import BrokerCustomer from "@/content/pasargad/BrokerCustomer";
import Commitment from "@/content/pasargad/Commitment";
import PowerOfAttorney from "@/content/pasargad/PowerOfAttorney";
import Supplement from "@/content/pasargad/Supplement";
import Usage from "@/content/pasargad/Usage";
import { api } from "@/lib/api";
import { useApp, useCountdown } from "@/lib/app";
import { toLatin, useLang, type Text } from "@/lib/i18n";
import { reached } from "@/lib/types";
import { Icon } from "../art";
import { Note } from "../fields";
import { ErrorSummary } from "../form";
import { Back, Button, StageScreen } from "../shell";
import { useSubmit } from "./shared";

const DOCUMENTS: { id: string; title: Text; Body: ComponentType }[] = [
  { id: "usage", title: ["قرارداد استفاده از خدمات برخط کارگزار", "Agreement for the broker’s online services"], Body: Usage },
  { id: "supplement", title: ["الحاقیه قرارداد معاملات برخط اوراق بهادار", "Supplement to the online trading agreement"], Body: Supplement },
  { id: "attorney", title: ["وکالتنامه", "Power of attorney"], Body: PowerOfAttorney },
  { id: "commitment", title: ["تعهدنامه استفاده از زیرساخت‌ برخط", "Commitment on using the online platform"], Body: Commitment },
  { id: "customer", title: ["قرارداد جامع مشتری و کارگزار (در خصوص اوراق بهادار)", "General customer and broker agreement (securities)"], Body: BrokerCustomer },
];

export function Agreements() {
  const app = useApp(), { t, n, lang } = useLang(), wait = useCountdown(120), { busy, submit } = useSubmit();
  const signed = reached(app.profile!.userState, "ContractSigned");
  const [accepted, setAccepted] = useState<string[]>(() => (signed ? DOCUMENTS.map((d) => d.id) : (app.draft<string[]>("accepted") ?? [])));
  const [code, setCode] = useState("");
  const [tries, setTries] = useState(0);
  const [sent, setSent] = useState(false);
  const left = DOCUMENTS.filter((d) => !accepted.includes(d.id));
  const issues = [...left.map((d) => ({ id: "accept-" + d.id, text: t([`«${t(d.title)}» را بخوانید و تایید کنید.`, `Read and accept “${t(d.title)}”.`]) })), ...(code ? [] : [{ id: "otp", text: t(["کد پیامک شده را وارد کنید.", "Enter the code from the text message."]) }])];

  const toggle = (id: string, on: boolean) => {
    const next = on ? [...accepted, id] : accepted.filter((x) => x !== id);
    setAccepted(next);
    app.setDraft("accepted", next);
    app.setSave("saved");
  };
  const sign = () => {
    if (issues.length) return setTries(tries + 1);
    void submit(async () => {
      await api("POST", "/users/signContract", { otp: code });
      app.setDraft("accepted", null);
      await app.advance("agreements");
    });
  };
  const send = () => submit(async () => {
    await api("POST", "/users/signContractOTP", {});
    wait.start();
    setSent(true);
  });
  return (
    <StageScreen bar={<><Back />{signed ? <><p /><Button busy={busy} onClick={() => void submit(() => app.advance("agreements"))}>{t(["ادامه", "Continue"])}</Button></> : <><p>{t([`${n(accepted.length)} از ${n(5)} سند تایید شده`, `${accepted.length} of 5 documents accepted`])}</p><Button icon="shield" busy={busy} onClick={sign}>{t(["امضا و ادامه", "Sign and continue"])}</Button></>}</>}>
      {tries > 0 && issues.length > 0 && <ErrorSummary again={tries} issues={issues} />}
      {signed && <Note kind="good">{t(["این قراردادها امضا شده اند. می توانید دوباره آن ها را بخوانید.", "These agreements are signed. You can still read them."])}</Note>}
      {lang === "en" && <Note>The legal text is in Persian only. The titles here are translations to help you.</Note>}
      <section className="docs">
        {DOCUMENTS.map(({ id, title, Body }, i) => (
          <details key={id} className={accepted.includes(id) ? "ok" : ""}>
            <summary><b className="mono" aria-hidden="true">{n("0" + (i + 1))}</b><span>{t(title)}</span><em>{accepted.includes(id) ? <><Icon name="ok" size={20} />{signed ? t(["امضا شده", "Signed"]) : t(["تایید شده", "Accepted"])}</> : t(["خواندن", "Read"])}</em></summary>
            <div className="legal" lang="fa" dir="rtl" tabIndex={0} role="region" aria-label={t(title)}><Body /></div>
            {!signed && <label className="ch"><input type="checkbox" id={"accept-" + id} checked={accepted.includes(id)} onChange={(e) => toggle(id, e.target.checked)} /><span>{t(["این سند را خواندم و می پذیرم", "I have read and accept this document"])}</span></label>}
          </details>
        ))}
      </section>
      {!signed && (
        <section className="group"><h2>{t(["امضا با کد پیامکی", "Sign with a text message"])}</h2>
          <Note kind="warn">{t(["مشتری گرامی؛ رمز يكبار مصرف ارسالي و ساير اطلاعات محرمانه خود را در اختيار ساير اشخاص غير ذيصلاح قرار ندهید. در صورت انجام اين امر كليه مسئوليتهاي قانوني و عواقب ناشي از آن بر عهده شما خواهد بود.", "Never share this code or your other private details with anyone who isn’t authorised. You are legally responsible for what happens if you do."])}</Note>
          <div className={"f otp" + (tries && !code ? " bad" : "")}>
            <label htmlFor="otp">{t(["کد پیامک شده", "Code from the text message"])}</label>
            <div className="inline"><input id="otp" className="in ltr" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(toLatin(e.target.value).trim())} />
              <button type="button" className="btn alt" disabled={busy || wait.left > 0} onClick={() => void send()}>{wait.left > 0 ? t([`ارسال دوباره تا ${n(wait.text)}`, `Send again in ${wait.text}`]) : sent ? t(["ارسال دوباره", "Send again"]) : t(["ارسال کد", "Text me a code"])}</button></div>
            {sent && <p className="help" role="status">{t([`کد به شماره ${n(app.profile!.mobile)} فرستاده شد.`, `We sent a code to ${app.profile!.mobile}.`])}</p>}
          </div>
        </section>
      )}
    </StageScreen>
  );
}
