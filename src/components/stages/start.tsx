"use client";
import { useState } from "react";
import { api, get } from "@/lib/api";
import { useApp, useCountdown } from "@/lib/app";
import { BROKER } from "@/lib/config";
import { useLang } from "@/lib/i18n";
import { SEJAM_STATUS } from "@/lib/options";
import { check, code } from "@/lib/rules";
import { Banner, Icon } from "../art";
import { Note, TextField } from "../fields";
import { Form } from "../form";
import { Button, External, Screen } from "../shell";

/** Before the eight stages: bring details over from Sejam when possible, then ask about the bank's special account. */
export function Start() {
  const app = useApp(), { t, n } = useLang(), s = app.session!, wait = useCountdown(180);
  const [asked, setAsked] = useState(false);
  const [busy, setBusy] = useState("");
  const [special, setSpecial] = useState(s.claimedSpecialAccount === true);
  const canImport = !s.sejamEnqFailed && !!s.isAuthorizedInSejam && !s.status;

  const run = async (name: string, f: () => Promise<void>) => {
    setBusy(name);
    try {
      await f();
    } catch (e) {
      const m = app.fail(e);
      if (m) app.notify(m, "stop");
    }
    setBusy("");
  };
  const receive = async (otp: string) => {
    await api("GET", "/users/getUserSejam/" + encodeURIComponent(otp));
    for (const k of ["identity", "contact", "work", "finances"]) app.setDraft(k, null);
    app.setReady({ identity: false, work: false });
    app.updateSession({ status: true });
  };
  const request = () => run("sms", async () => {
    const r = await api("POST", "/users/otp/1", { uniqueIdentifier: app.profile!.userData });
    wait.start();
    if (r.activeOtp) await receive("");
    else setAsked(true);
  });
  const claim = (has: boolean) => run(has ? "has" : "none", async () => {
    await api("POST", "/users/claimSpecialAccount/" + (has ? 1 : 2), {});
    app.updateSession({ claimedSpecialAccount: has });
    if (has) setSpecial(true);
    else await app.advance("start");
  });
  const state = s.sejamStatus?.status && SEJAM_STATUS[s.sejamStatus.status.toUpperCase()];

  return (
    <Screen tag={["شروع", "Start"]} title={["آماده سازی پرونده", "Set up your profile"]} lead={["اگر در سجام ثبت نام کرده اید، اطلاعات شما از همان جا می آید.", "If you’re registered with Sejam, the national customer database, we can bring your details from there."]} art="start" caption={["پیش از شروع", "Before you begin"]}>
      <Banner />
      <section className="group"><h2>{t(["اطلاعات سجام", "Sejam details"])}</h2>
        {s.sejamEnqFailed ? <Note kind="warn">{t(["سجام اکنون پاسخ نمی دهد. می توانید اطلاعات را خودتان وارد کنید.", "Sejam isn’t responding right now. You can enter your details yourself."])}</Note>
          : !s.isAuthorizedInSejam ? <Note>{t(["هویت شما هنوز در سجام تایید نشده است", "Your identity isn’t confirmed in Sejam yet"])}{state && <> ({t(state)})</>}{t([". اطلاعات را خودتان وارد کنید. ثبت نام سجام در پایان همین مسیر انجام می شود.", ". Enter your details yourself. You can register with Sejam at the end."])}</Note>
          : s.status ? <Note kind="good">{t(["اطلاعات شما از سجام دریافت شد.", "Your details have arrived from Sejam."])}</Note>
          : <>
              <p>{t(["اطلاعات شما در سجام موجود است. برای دریافت آن، کدی به تلفن همراه شما پیامک می شود.", "Your details are in Sejam. We’ll text a code to your phone so you can bring them here."])}</p>
              {asked && (
                <Form id="sejam-code" values={{ otp: "" }} check={(v) => check(v, { otp: code() })} onSubmit={(v) => receive(v.otp)}>
                  <TextField name="otp" label={["کد پیامک شده", "Code from the text message"]} numeric auto="one-time-code" icon="phone" />
                </Form>
              )}
              <div className="acts">
                {asked && <button type="submit" form="sejam-code" className="btn">{t(["دریافت اطلاعات", "Get my details"])}</button>}
                <button type="button" className={asked ? "txt" : "btn"} disabled={busy === "sms" || wait.left > 0} onClick={() => void request()}>
                  {wait.left > 0 ? t([`ارسال دوباره تا ${n(wait.text)}`, `Send again in ${wait.text}`]) : asked ? t(["ارسال دوباره کد", "Send the code again"]) : t(["ارسال کد", "Text me a code"])}
                </button>
              </div>
            </>}
      </section>
      {!canImport && (
        <section className="group"><h2>{t(["آیا حساب «ویژه معاملات آنلاین سهام» بانک پاسارگاد دارید؟", "Do you have Bank Pasargad’s special account for online trading?"])}</h2>
          <div className="twoup">
            <div><p>{t(["اگر این حساب را در شعبه باز کرده اید و هویت شما در بانک تایید شده است، با بانکداری مجازی وارد شوید.", "If you opened it at a branch and the bank confirmed your identity, sign in with your internet banking details."])}</p>
              {special ? <External href={BROKER.bankLogin} className="btn">{t(["ورود به بانک", "Go to the bank"])}</External>
                : <button type="button" className="btn alt" disabled={!!busy} onClick={() => void claim(true)}>{t(["دارم", "I have one"])}</button>}
            </div>
            <div><p>{t(["بدون این حساب هم می توانید ثبت نام کنید. در پایان به مرکز پذیرش مراجعه می کنید.", "You can register without it. You’ll visit a branch at the end."])}</p>
              <Button busy={busy === "none"} disabled={!!busy} onClick={() => void claim(false)}>{t(["ندارم، ادامه", "I don’t, continue"])}</Button>
            </div>
          </div>
        </section>
      )}
      <p className="msg sec"><Icon name="shield" /><span><b>{t(["ثبت نام چطور ذخیره می شود", "How your answers are saved"])}</b>{t(["هر مرحله با زدن «ادامه» در سرور ثبت می شود. پاسخ های نیمه کاره تا بستن این پنجره می مانند.", "Each stage is saved on the server when you continue. Unfinished answers stay until you close this window."])}</span></p>
    </Screen>
  );
}
