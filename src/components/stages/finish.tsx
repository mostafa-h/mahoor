"use client";
import { useEffect, useRef, useState } from "react";
import { api, get } from "@/lib/api";
import { useApp, useCountdown } from "@/lib/app";
import { BROKER, isTauri, MOCK } from "@/lib/config";
import { useLang, type Text } from "@/lib/i18n";
import { check, code } from "@/lib/rules";
import { Drawing } from "../art";
import { Note, TextField } from "../fields";
import { Form } from "../form";
import { LiquidHeart } from "../motion";
import { Button, External, Screen } from "../shell";
import { useSubmit } from "./shared";

/** Only for people who are not in Sejam yet: pay its fee, then send the details there. */
export function Sejam({ onSkip }: { onSkip: () => void }) {
  const app = useApp(), { t, n } = useLang(), wait = useCountdown(180), { busy, submit } = useSubmit();
  const [asked, setAsked] = useState(false);
  const [token, setToken] = useState("");
  const [paying, setPaying] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const p = app.profile!, paid = p.payment === 1, done = !!p.sejamInsertDate, mobile = p.mobile.replace(/^0/, "");

  const request = () => submit(async () => {
    await api("POST", "/users/otp/2", { mobile });
    wait.start();
    setAsked(true);
  });
  const send = (otp: string) => submit(async () => {
    const r = await api("GET", `/users/existsInEntryNode/${mobile}/${encodeURIComponent(otp)}`);
    if (r.existence || !r.issuerOtp) return app.notify(t(["سجام ثبت نام با این شماره را نپذیرفت. شاید پیش تر ثبت نام کرده باشید.", "Sejam didn’t accept this number. You may already be registered there."]), "stop");
    if (paid) {
      await api("POST", "/users/registerInSejam/" + encodeURIComponent(String(r.issuerOtp)), {});
      await app.refresh();
      return app.notify(t(["اطلاعات شما در سجام ثبت شد", "Your details are now in Sejam"]));
    }
    const { paymentToken } = await get<{ paymentToken: string }>("/payment/paymentToken/" + p.userData);
    if (isTauri() && !MOCK) {
      const { WebviewWindow } = await import("@tauri-apps/api/webviewWindow");
      new WebviewWindow("payment", { url: "pay#" + encodeURIComponent(paymentToken), title: "NEXUS / ID", width: 1000, height: 760 });
    } else setToken(paymentToken);
    setPaying(true);
  });
  useEffect(() => {
    if (token && !MOCK) form.current?.submit();
  }, [token]);
  const refresh = () => submit(async () => {
    const { profile } = await app.refresh();
    if (profile.payment === 1) { setPaying(false); setAsked(false); }
    else app.notify(t(["پرداخت هنوز تایید نشده است.", "The payment isn’t confirmed yet."]), "stop");
  });
  const pretend = () => submit(async () => {
    const { patchUser } = await import("@/lib/mock/server");
    patchUser({ payment: 1 });
    await app.refresh();
    setPaying(false);
    setAsked(false);
  });

  return (
    <Screen tag={["گام اختیاری", "Optional step"]} title={["ثبت نام در سجام", "Register with Sejam"]} lead={["ثبت نام شما در کارگزاری انجام شد. می توانید سجام را هم همین جا کامل کنید.", "Your registration with the broker is in. You can also complete Sejam here."]} art="start" caption={["سامانه ملی مشتریان", "National customer database"]}
      bar={<><button type="button" className="quiet" onClick={onSkip}>{done ? t(["پایان", "Finish"]) : t(["مایل نیستم", "Not now"])}</button><p /></>}>
      {done ? <Note kind="good">{t(["اطلاعات شما با موفقیت در سجام ثبت شد.", "Your details were registered with Sejam."])}</Note>
        : paying ? (
          <section className="group"><h2>{t(["پرداخت هزینه سجام", "Pay the Sejam fee"])}</h2>
            <p>{MOCK ? t(["در حالت نمایشی درگاه بانکی باز نمی شود.", "Demo mode doesn’t open the bank’s payment page."]) : t(["صفحه پرداخت باز شد. پس از پرداخت به این صفحه برگردید.", "The payment page is open. Come back here when you have paid."])}</p>
            <div className="acts">{MOCK ? <button type="button" className="btn" onClick={() => void pretend()}>{t(["پرداخت آزمایشی", "Pretend to pay"])}</button> : <Button busy={busy} onClick={() => void refresh()}>{t(["پرداخت کردم", "I have paid"])}</Button>}</div>
            {!MOCK && <form ref={form} method="post" action={BROKER.payment} hidden><input type="hidden" name="paymentToken" value={token} readOnly /></form>}
          </section>
        ) : (
          <section className="group"><h2>{paid ? t(["ارسال اطلاعات به سجام", "Send your details to Sejam"]) : t(["تایید شماره و پرداخت", "Confirm your number and pay"])}</h2>
            {paid ? <Note kind="good">{t(["پرداخت انجام شد. یک کد دیگر بگیرید تا اطلاعات شما فرستاده شود.", "Your payment went through. Get one more code to send your details."])}</Note>
              : <p>{t(["با پرداخت هزینه سجام، ثبت نام شما در آن سامانه خودکار انجام می شود.", "Once you pay the Sejam fee, we register you there automatically."])}</p>}
            {asked && <Form key={String(paid)} id="sejam-otp" values={{ otp: "" }} check={(v) => check(v, { otp: code() })} onSubmit={(v) => send(v.otp)}><TextField name="otp" label={["کد پیامک شده", "Code from the text message"]} numeric auto="one-time-code" icon="phone" /></Form>}
            <div className="acts">
              {asked && <Button type="submit" form="sejam-otp" busy={busy}>{paid ? t(["ثبت در سجام", "Register with Sejam"]) : t(["ادامه به پرداخت", "Continue to payment"])}</Button>}
              <button type="button" className={asked ? "txt" : "btn"} disabled={busy || (asked && wait.left > 0)} onClick={() => void request()}>{asked && wait.left > 0 ? t([`ارسال دوباره تا ${n(wait.text)}`, `Send again in ${wait.text}`]) : asked ? t(["ارسال دوباره کد", "Send the code again"]) : t(["ارسال کد", "Text me a code"])}</button>
            </div>
          </section>
        )}
      <section className="group"><h2>{t(["کد رهگیری سجام را دارید؟", "Do you have a Sejam tracking code?"])}</h2>
        <p>{t(["با کد رهگیری می توانید هویت خود را غیرحضوری تایید کنید.", "With a tracking code you can confirm your identity online."])}</p>
        <div className="acts"><External href={BROKER.identityCheck}>{t(["شروع احراز هویت", "Start the identity check"])}</External></div>
      </section>
    </Screen>
  );
}

const STEPS: Text[] = [
  ["پس از تکمیل مراحل ثبت نام در سایت، جهت احراز هویت با تعیین وقت قبلی و با به همراه داشتن اصل کارت ملی و اصل شناسنامه به مرکز منتخب خود مراجعه نمایید. (مشتریانی که سپرده ویژه معاملات آنلاین در شعب بانک افتتاح نموده اند نیازی به انجام این مرحله ندارند.)", "Make an appointment and visit the branch you chose, with your original national ID card and birth certificate. If you opened the special account at a bank branch, you can skip this."],
  ["چنانچه مدارک شما کامل باشد، حساب کاربری پس از تأیید کارشناسان، فعال و نام کاربری و رمز عبور معاملات برخط کارگزاری بانک پاسارگاد ظرف 4 روز کاری از طریق ایمیل و پیامک ارسال می گردد.", "If your documents are complete, your account is activated after our staff approve it. Bank Pasargad Brokerage sends your online trading username and password by email and text message within 4 working days."],
  ["در صورت تمایل به خرید سهام مستقیم از حساب بانک پاسارگاد، می توانید پس از ورود به سامانه بانکداری مجازی بانک پاسارگاد، از منوی \" خدمات آنلاین سهام \" مجوز برداشت از سپرده مورد نظر را فعال نمایید.", "To buy shares directly from a Bank Pasargad account, sign in to its internet banking and allow withdrawals under “Online share services”."],
  ["جهت پیگیری ثبت نام با شماره 42392000-021 داخلی 1 (ثبت نام و پیگیری ثبت نام) تماس حاصل فرمایید.", "To ask about your registration, call 021-42392000, extension 1."],
];
export function Done() {
  const { t, n } = useLang(), app = useApp(), h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { window.scrollTo(0, 0); h1.current?.focus({ preventScroll: true }); }, []);
  return (
    <main id="main"><div className="done">
      <Drawing name="review" states={Array(8).fill("done")} />
      <div>
        <p><span className="phase up">{t(["ثبت شد", "Submitted"])}</span></p>
        <h1 ref={h1} tabIndex={-1}>{t(["ثبت نام شما دریافت شد", "Your registration is in"])}</h1>
        <p>{t(["اطلاعات شما ثبت شد و کارشناسان در حال بررسی آن هستند. مراحل بعد:", "Your information is saved and our staff are checking it. What happens next:"])}</p>
        <ol className="next">{STEPS.map((s, i) => <li key={i}><b aria-hidden="true">{n(i + 1)}</b><span>{t(s)}</span></li>)}</ol>
        <div className="acts"><External href={BROKER.branches} className="btn">{t(["نشانی مراکز پذیرش", "Find a branch"])}</External><button type="button" className="txt" onClick={() => void app.signOut()}>{t(["خروج", "Sign out"])}</button></div>
        <LiquidHeart />
      </div>
    </div></main>
  );
}
