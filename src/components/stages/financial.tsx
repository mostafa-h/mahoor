"use client";
import { useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { api, get } from "@/lib/api";
import { list, useApp, useData } from "@/lib/app";
import { changedAccounts, financesFrom, financialBody, newAccount, workFrom, type Finances, type Work } from "@/lib/convert";
import { useLang } from "@/lib/i18n";
import { ACCOUNT_TYPES, KNOWLEDGE, optionText, TRADES } from "@/lib/options";
import { checkFinances, checkWork, OTHER_JOB } from "@/lib/rules";
import type { FinancialInfo, Ref } from "@/lib/types";
import { ChoiceField, DateField, Group, ListField, Note, TextField } from "../fields";
import { Form } from "../form";
import { Back, Button, Loading, StageScreen } from "../shell";
import { useLocks, useSubmit } from "./shared";

export function FinancialStage({ part }: { part: "work" | "finances" }) {
  const app = useApp(), { t } = useLang(), data = useData(() => get<FinancialInfo>("/users/getFinancialInfo"));
  const { busy, submit } = useSubmit(), server = data.data, locked = useLocks(server?.notFilledInSejam);
  const sejam = !!(app.session!.isAuthorizedInSejam && app.session!.status);
  const special = app.profile!.claimedSpecialAccount === true;
  // Accounts from Sejam are checked there, so an incomplete one does not stop the customer here.
  const skip = (f: string) => locked(f) || (f === "accounts" && sejam);

  const start = (): Finances => {
    const f = financesFrom(server!);
    return { ...f, accounts: f.accounts.length || special || sejam ? f.accounts : [newAccount()] };
  };
  const send = async (w: Work, f: Finances) => {
    for (const a of changedAccounts(f.accounts, start().accounts)) await api("POST", "/users/editAccount", a);
    await api("POST", app.profile!.userState === "UserInfo" ? "/users/registerFinancialInfo" : "/users/updateFinancialInfo", financialBody(w, f));
    app.setDraft("work", null);
    app.setDraft("finances", null);
    await app.advance(part);
  };
  const saveWork = (v: Work) => submit(async () => {
    app.setDraft("work", v);
    app.setReady({ work: true });
    const f = { ...start(), ...app.draft<Finances>("finances") };
    if (app.profile!.userState !== "UserInfo" && !Object.keys(checkFinances(f, skip)).length) await send(v, f);
    else app.open("finances", app.fixing);
  });
  const saveFinances = (v: Finances) => submit(() => send({ ...workFrom(server!), ...app.draft<Work>("work") }, v));

  return (
    <StageScreen bar={server && <><Back /><p>{t(["پاسخ ها خودکار ذخیره می شوند", "Answers save as you type"])}</p><Button type="submit" form="financial" busy={busy}>{app.fixing ? t(["ذخیره", "Save"]) : t(["ادامه", "Continue"])}</Button></>}>
      {!server ? <Loading error={data.error} retry={data.reload} />
        : part === "work" ? <WorkForm values={workFrom(server)} locked={locked} onSubmit={saveWork} />
        : <Form<Finances> id="financial" draft="finances" values={start()} locked={(f) => locked(f) && f !== "accounts" && f !== "financialBrokers" && !!start()[f as keyof Finances]} check={(v, l) => checkFinances(v, (f) => l(f) || skip(f))} onSubmit={saveFinances}>
            <Group title={["آشنایی با بازار", "Financial knowledge"]} half><ChoiceField name="tradingKnowledgeLevel" label={["آشنایی شما با مفاهیم مالی و اوراق بهادار", "How well do you know finance and securities?"]} options={KNOWLEDGE} wide /></Group>
            <Group title={["معاملات سال آینده", "Trading next year"]} half><ChoiceField name="transactionLevel" label={["پیش بینی ارزش معاملات شما در یک سال آینده", "How much do you expect to trade in the next year?"]} options={TRADES} wide /></Group>
            <Group title={["دارایی و درآمد", "Assets and income"]}>
              <TextField name="assetsValue" label={["ارزش تقریبی دارایی ها (ریال)", "Value of your assets (rials)"]} numeric optional money={["ریال", "rials"]} icon="coins" />
              <TextField name="inComingAverage" label={["متوسط درآمد ماهانه (ریال)", "Average monthly income (rials)"]} numeric optional money={["ریال", "rials"]} icon="coins" />
            </Group>
            <Group title={["معاملات تا امروز", "Trading so far"]}>
              <TextField name="sExchangeTransaction" label={["بورس و فرابورس (میلیون ریال)", "Tehran stock markets (million rials)"]} numeric optional money={["میلیون ریال", "million rials"]} />
              <TextField name="cExchangeTransaction" label={["بورس های کالایی (میلیون ریال)", "Commodity markets (million rials)"]} numeric optional money={["میلیون ریال", "million rials"]} />
              <TextField name="outExchangeTransaction" label={["بورس های خارج از کشور (هزار دلار)", "Foreign markets (thousand US dollars)"]} numeric optional money={["هزار دلار", "thousand dollars"]} />
              <ListField name="financialBrokers" label={["کارگزاری های قبلی شما", "Brokers you have used"]} optional many show="title" load={() => list("financialBrokers")} />
            </Group>
            <Accounts special={special} />
          </Form>}
    </StageScreen>
  );
}

function WorkForm({ values, locked, onSubmit }: { values: Work; locked: (f: string) => boolean; onSubmit: (v: Work) => Promise<void> }) {
  return (
    <Form<Work> id="financial" draft="work" values={values} locked={(f) => locked(f === "job" ? "jobTitle" : f) && !!values[f as keyof Work]} check={checkWork} onSubmit={onSubmit}>
      {(form) => {
        const job = form.watch("job");
        return <>
          <Group title={["شغل شما", "Your job"]}>
            <ListField name="job" label={["عنوان شغل", "Job title"]} show="title" load={() => list("jobs")} />
            {job && job.title === OTHER_JOB && <TextField name="jobDescription" label={["شغل خود را بنویسید", "Describe your job"]} help={["به فارسی", "In Persian"]} />}
            <TextField name="position" label={["سمت", "Position"]} help={["به فارسی", "In Persian"]} optional />
            <DateField name="employmentDate" label={["تاریخ شروع به کار", "Start date"]} optional past />
          </Group>
          <Group title={["محل کار", "Workplace"]}>
            <TextField name="companyName" label={["نام شرکت یا موسسه", "Company or organisation"]} help={["به فارسی", "In Persian"]} optional icon="build" />
            <TextField name="companyPostalCode" label={["کد پستی محل کار", "Workplace postal code"]} help={["ده رقم", "10 digits"]} numeric max={10} />
            <TextField name="companyAddress" label={["نشانی محل کار", "Workplace address"]} wide icon="pin" />
            <TextField name="companyEmail" label={["ایمیل محل کار", "Workplace email"]} type="email" ltr wide icon="mail" />
            <TextField name="companyCityPrefix" label={["کد شهر", "Area code"]} numeric max={3} />
            <TextField name="companyPhone" label={["تلفن محل کار", "Workplace phone"]} numeric max={8} />
            <TextField name="companyFaxPrefix" label={["کد شهر دورنگار", "Fax area code"]} numeric max={3} optional />
            <TextField name="companyFax" label={["دورنگار", "Fax number"]} numeric max={8} optional />
          </Group>
        </>;
      }}
    </Form>
  );
}

function Accounts({ special }: { special: boolean }) {
  const { t, n } = useLang(), app = useApp(), { control, setValue } = useFormContext<Finances>();
  const { fields, append, remove } = useFieldArray({ control, name: "accounts", keyName: "rowId" });
  const [deposit, setDeposit] = useState("");
  const { busy, submit } = useSubmit();
  const confirm = () => submit(async () => {
    const r = await api("POST", "/users/confirmCustomerDepositNumber", { depositNumber: deposit });
    if (r.Message) app.notify(String(r.Message), r.MessageCode === 701 ? "good" : "stop");
    if (r.MessageCode === 701) {
      const fresh = await get<FinancialInfo>("/users/getFinancialInfo");
      setValue("accounts", financesFrom(fresh).accounts, { shouldValidate: true });
    }
  });
  const hasSpecial = fields.some((a) => a.fixed);
  return (
    <section className="group"><h2>{t(["حساب بانکی", "Bank account"])}</h2>
      <p className="help">{t(["واریز و برداشت معاملات با این حساب انجام می شود. حساب باید به نام خودتان باشد.", "Payments for your trades use this account. It must be in your own name."])}</p>
      {special && !hasSpecial && (
        <div className="f rec"><label htmlFor="deposit">{t(["شماره حساب سپرده ویژه", "Special deposit account number"])}</label>
          <div className="inline"><input id="deposit" className="in ltr" value={deposit} onChange={(e) => setDeposit(e.target.value)} /><button type="button" className="btn alt" disabled={busy || !deposit} onClick={() => void confirm()}>{t(["بررسی حساب", "Check account"])}</button></div>
        </div>
      )}
      <NoAccountError />
      {fields.map((a, i) => a.fixed ? (
        <Note key={a.rowId} kind="good"><b>{t(optionText(ACCOUNT_TYPES, a.type)!)}</b> {a.accountNumber}</Note>
      ) : (
        <div className="rec" key={a.rowId} role="group" aria-label={t(["حساب", "Account"]) + " " + n(i + 1)}>
          <header><h3>{t(["حساب", "Account"])} {n(i + 1)}</h3>{fields.length > 1 && !a._id && <button type="button" className="txt" onClick={() => remove(i)}>{t(["حذف", "Remove"])}</button>}</header>
          <div className="fields">
            <ListField name={`accounts.${i}.bank`} label={["نام بانک", "Bank"]} load={() => list<Ref[]>("banks")} />
            <ListField name={`accounts.${i}.branchCity`} label={["شهر شعبه", "Branch city"]} load={() => list<Ref[]>("cities")} />
            <TextField name={`accounts.${i}.branchName`} label={["نام شعبه", "Branch name"]} help={["به فارسی", "In Persian"]} />
            <TextField name={`accounts.${i}.branchCode`} label={["کد شعبه", "Branch code"]} numeric max={20} />
            <ChoiceField name={`accounts.${i}.type`} label={["نوع حساب", "Account type"]} options={ACCOUNT_TYPES.slice(0, 3)} wide />
            <TextField name={`accounts.${i}.accountNumber`} label={["شماره حساب", "Account number"]} help={["عدد و نقطه", "Numbers and dots"]} numeric max={20} icon="bank" />
            <TextField name={`accounts.${i}.sheba`} label={["شماره شبا", "IBAN (Sheba)"]} help={["۲۴ رقم، بدون IR", "24 digits, without IR"]} numeric max={24} icon="bank" />
          </div>
        </div>
      ))}
      {!special && !fields.length && <button type="button" className="add" onClick={() => append(newAccount())}>+ {t(["افزودن حساب بانکی", "Add a bank account"])}</button>}
    </section>
  );
}
function NoAccountError() {
  const { formState } = useFormContext<Finances>(), { t } = useLang();
  return formState.errors.accounts?.message ? <Note kind="stop">{t(["یک حساب بانکی اضافه کنید.", "Add a bank account."])}</Note> : null;
}
