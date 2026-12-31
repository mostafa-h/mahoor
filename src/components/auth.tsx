"use client";
import { useCallback, useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { api, ApiError } from "@/lib/api";
import { useApp, useCountdown } from "@/lib/app";
import { MOCK } from "@/lib/config";
import { toLatin, useLang } from "@/lib/i18n";
import { check, code, mobile, nationalId, password, required } from "@/lib/rules";
import type { Session } from "@/lib/types";
import { Banner } from "./art";
import { Note, TextField } from "./fields";
import { Form } from "./form";
import { Button, Screen } from "./shell";
import { useSubmit } from "./stages/shared";

function useCaptcha() {
  const [c, set] = useState<{ svg: string; token: string } | null>(null);
  const load = useCallback(async () => {
    set(null);
    const r = await api<{ data?: string; txtEnc?: string }>("GET", "/users/captcha").catch(() => null);
    set({ svg: r?.data ?? "", token: r?.txtEnc ?? "" });
  }, []);
  useEffect(() => void load(), [load]);
  return { ...c, ready: !!c, load };
}
type Captcha = ReturnType<typeof useCaptcha>;

function CaptchaField({ captcha }: { captcha: Captcha }) {
  const { t } = useLang(), { setValue } = useFormContext();
  return (
    <div className="captcha wide">
      <TextField name="captcha" label={["کد امنیتی", "Security code"]} help={["نویسه های داخل تصویر", "The characters in the picture"]} ltr />
      <div className="pic">{captcha.svg ? <img src={"data:image/svg+xml;utf8," + encodeURIComponent(captcha.svg)} alt={t(["تصویر کد امنیتی", "Security code picture"])} /> : <span>{captcha.ready ? t(["دریافت نشد", "Didn’t load"]) : "…"}</span>}
        <button type="button" className="txt" onClick={() => { setValue("captcha", ""); void captcha.load(); }}>{t(["تصویر تازه", "New picture"])}</button></div>
    </div>
  );
}

type View = "in" | "up" | "forgot";
export function Auth() {
  const [view, setView] = useState<View>("in");
  const go = (v: View) => setView(v);
  return view === "in" ? <SignIn key="in" go={go} /> : <TwoStep key={view} kind={view} go={go} />;
}

function SignIn({ go }: { go: (v: View) => void }) {
  const app = useApp(), { t } = useLang(), captcha = useCaptcha(), { busy, submit } = useSubmit();
  const enter = (v: { username: string; password: string; captcha: string }) => submit(async () => {
    try {
      await app.signIn(await api<Session>("POST", "/users/login", { username: v.username, password: v.password, captcha: toLatin(v.captcha), captchaTkn: captcha.token, isAdmin: false }));
    } catch (e) {
      void captcha.load();
      // The server uses 417 for a message that is not a failure, such as "we sent you a new password".
      if (e instanceof ApiError && e.status === 417) return app.notify(e.message);
      throw e;
    }
  });
  return (
    <Screen tag={["ورود", "Sign in"]} title={["خوش آمدید", "Welcome back"]} lead={["با کد ملی وارد شوید تا ثبت نام را از همان جا که ماندید ادامه دهید.", "Sign in with your national ID to continue your registration where you left off."]} art="identity" caption={["ورود امن", "Secure sign-in"]}
      bar={<><button type="button" className="quiet plainq" onClick={() => go("up")}>{t(["ساخت حساب", "Create an account"])}</button><p /><Button type="submit" form="signin" busy={busy}>{t(["ورود", "Sign in"])}</Button></>}>
      <Banner />
      {MOCK && <Note><b>{t(["حالت نمایشی", "Demo mode"])}</b>{t([" هر کد ملی ده رقمی، رمز و کدی پذیرفته می شود. نمونه: 1111111111 و Demo1234. برای دیدن خطا 0000 بنویسید.", " Any 10-digit ID, password and code work, for example 1111111111 and Demo1234. Type 0000 to see an error."])}</Note>}
      <Form id="signin" values={{ username: "", password: "", captcha: "" }} check={(v) => check(v, { username: required(), password: required(), captcha: code() })} onSubmit={enter}>
        <section className="group plain"><div className="fields">
          <TextField name="username" label={["کد ملی", "National ID"]} numeric icon="id" auto="username" />
          <TextField name="password" label={["کلمه عبور", "Password"]} type="password" ltr icon="lock" auto="current-password" />
          <CaptchaField captcha={captcha} />
        </div><button type="button" className="txt" onClick={() => go("forgot")}>{t(["کلمه عبور را فراموش کرده ام", "I forgot my password"])}</button></section>
      </Form>
    </Screen>
  );
}

/** Creating an account and choosing a new password: ask for a text message, then use the code from it. */
function TwoStep({ kind, go }: { kind: "up" | "forgot"; go: (v: View) => void }) {
  const app = useApp(), { t, n } = useLang(), up = kind === "up", captcha = useCaptcha(), wait = useCountdown(120), { busy, submit } = useSubmit();
  const [who, setWho] = useState("");
  const guarded = (f: () => Promise<void>) => submit(async () => {
    try { await f(); } catch (e) { void captcha.load(); throw e; }
  });
  const ask = (v: { who: string; captcha: string }) => guarded(async () => {
    const common = { captcha: toLatin(v.captcha), captchaTkn: captcha.token };
    await api("POST", up ? "/users/sendSmsRegistration" : "/users/sendSms", up ? { mobile: v.who, ...common } : { uniqueIdentifier: v.who, ...common });
    setWho(v.who);
    wait.start();
    void captcha.load();
  });
  const finish = (v: { id: string; password: string; again: string; otp: string; captcha: string }) => guarded(async () => {
    const r = up
      ? await api("POST", "/users/register", { uniqueIdentifier: v.id, password: v.password, mobile: who, captcha: toLatin(v.captcha), captchaTkn: captcha.token, otp: v.otp })
      : await api("POST", "/users/changePassword", { uniqueIdentifier: who, password: v.password, retypePassword: v.again, otp: v.otp });
    app.notify(typeof r.message === "string" ? r.message : up ? t(["حساب شما ساخته شد. وارد شوید.", "Your account is ready. Sign in."]) : t(["کلمه عبور تغییر کرد. وارد شوید.", "Your password has changed. Sign in."]));
    go("in");
  });
  return (
    <Screen key={who ? 2 : 1} tag={up ? ["حساب تازه", "New account"] : ["بازیابی", "Recovery"]} title={up ? ["ساخت حساب", "Create your account"] : ["کلمه عبور تازه", "Choose a new password"]} art={up ? "documents" : "review"}
      lead={who ? ["کد پیامک شده را وارد کنید.", "Enter the code we sent you."] : up ? ["ابتدا شماره تلفن همراه خود را تایید کنید.", "First, confirm your mobile number."] : ["کدی به تلفن همراه ثبت شده شما فرستاده می شود.", "We’ll text a code to the phone number on your account."]}
      caption={who ? ["گام دوم از دو", "Step 2 of 2"] : ["گام اول از دو", "Step 1 of 2"]}
      bar={<><button type="button" className="quiet plainq" onClick={() => (who ? setWho("") : go("in"))}>{who ? t(["بازگشت", "Back"]) : t(["بازگشت به ورود", "Back to sign in"])}</button><p>{who && wait.left > 0 && t([`ارسال دوباره کد تا ${n(wait.text)}`, `You can ask for another code in ${wait.text}`])}</p><Button type="submit" form="two" busy={busy}>{who ? (up ? t(["ساخت حساب", "Create account"]) : t(["ذخیره کلمه عبور", "Save password"])) : t(["ارسال کد", "Text me a code"])}</Button></>}>
      {!who ? (
        <Form id="two" values={{ who: "", captcha: "" }} check={(v) => check(v, { who: up ? mobile() : nationalId(), captcha: code() })} onSubmit={ask}>
          <section className="group"><div className="fields">
            {up ? <TextField name="who" label={["تلفن همراه", "Mobile number"]} help={["ده رقم، بدون صفر اول", "10 digits, without the first zero"]} numeric max={10} icon="phone" auto="tel-national" wide /> : <TextField name="who" label={["کد ملی", "National ID"]} help={["ده رقم", "10 digits"]} numeric max={10} icon="id" auto="username" wide />}
            <CaptchaField captcha={captcha} />
          </div></section>
        </Form>
      ) : (
        <Form id="two" values={{ id: "", password: "", again: "", otp: "", captcha: "" }} onSubmit={finish}
          check={(v) => ({ ...check(v, { otp: code(), password: password(), again: required(), ...(up ? { id: nationalId(), captcha: code() } : {}) }), ...(v.again && v.again !== v.password ? { again: "match" } : {}) })}>
          <section className="group"><div className="fields">
            <TextField name="otp" label={["کد پیامک شده", "Code from the text message"]} numeric icon="phone" auto="one-time-code" wide={!up} />
            {up && <TextField name="id" label={["کد ملی", "National ID"]} help={["نام کاربری شما خواهد بود", "This will be your username"]} numeric max={10} icon="id" auto="username" />}
            <TextField name="password" label={["کلمه عبور", "Password"]} help={["حداقل ۸ نویسه، با حروف کوچک و بزرگ انگلیسی و عدد", "At least 8 characters, with small and capital letters and a number"]} type="password" ltr icon="lock" auto="new-password" />
            <TextField name="again" label={["تکرار کلمه عبور", "Password again"]} type="password" ltr icon="lock" auto="new-password" />
            {up && <CaptchaField captcha={captcha} />}
          </div></section>
        </Form>
      )}
    </Screen>
  );
}
