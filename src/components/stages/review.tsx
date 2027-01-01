"use client";
import { useState } from "react";
import { api, get } from "@/lib/api";
import { useApp, useData } from "@/lib/app";
import { contactFrom, financesFrom, identityFrom, workFrom } from "@/lib/convert";
import { showDay } from "@/lib/dates";
import { useLang, type Text } from "@/lib/i18n";
import { ACCOUNT_TYPES, EDUCATION, GENDERS, HEARD_FROM, KNOWLEDGE, optionText, PROOFS, SPECIAL_BRANCH, TRADES, type Option } from "@/lib/options";
import { STAGES } from "@/lib/stages";
import type { BasicInfo, FinancialInfo, Ref } from "@/lib/types";
import { Icon } from "../art";
import { ErrorSummary } from "../form";
import { fold } from "../fields";
import { HoldButton, SearchExpand } from "../motion";
import { Back, Loading, StageScreen } from "../shell";
import { useSubmit } from "./shared";

type Row = [label: Text, value: string];

export function Review() {
  const app = useApp(), { t, n, lang } = useLang(), { busy, submit } = useSubmit();
  const [all, setAll] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [tries, setTries] = useState(0);
  const [find, setFind] = useState("");
  const data = useData(() => Promise.all([get<BasicInfo>("/users/getBasicInfo"), get<FinancialInfo>("/users/getFinancialInfo"), get<{ brokerBranch?: Ref; informedBy?: { id: number } }>("/users/authorizationBranch")]));

  const rows = (): Record<string, { brief: string[]; list: Row[] }> => {
    const [b, f, br] = data.data!, i = identityFrom(b), c = contactFrom(b), w = workFrom(f), m = financesFrom(f), a = m.accounts[0];
    const opt = (o: Option[], v: string) => { const x = optionText(o, v); return x ? t(x) : v; };
    const name = (r: Ref | "") => (r ? r.name : ""), day = (d: string) => showDay(d, lang), money = (v: string, u: Text) => (/^\d+$/.test(v) ? n(BigInt(v).toLocaleString("en")) + " " + t(u) : v);
    const branch = app.session!.claimedSpecialAccount ? SPECIAL_BRANCH.name : (br?.brokerBranch?.name ?? "");
    return {
      identity: { brief: [`${i.firstName} ${i.lastName}`, day(i.birthDate)], list: [
        [["نام", "First name"], i.firstName], [["نام خانوادگی", "Last name"], i.lastName], [["نام پدر", "Father’s name"], i.fatherName], [["کد ملی", "National ID"], n(b.uniqueIdentifier ?? app.profile!.userData)], [["جنسیت", "Gender"], opt(GENDERS, i.gender)], [["تاریخ تولد", "Date of birth"], day(i.birthDate)], [["محل تولد", "Place of birth"], name(i.placeOfBirth)],
        [["شماره شناسنامه", "Certificate number"], n(i.shNumber)], [["سری و سریال", "Series and serial"], n([i.seriShChar, i.seriSh, i.serial].filter(Boolean).join(" / "))], [["محل صدور", "Place of issue"], name(i.placeOfIssue)], [["مدرک تحصیلی", "Education"], opt(EDUCATION, i.educationLevel)], [["کد سهامداری", "Shareholder code"], n([i.stockCodeChar, i.stockCode].filter(Boolean).join(" "))],
        ...(i.hasAgent ? ([[["نماینده", "Representative"], `${i.agentFirstName} ${i.agentLastName}`], [["شماره شناسایی نماینده", "Representative’s ID"], n(i.agentId)], [["مدرک نمایندگی", "Proof of authority"], opt(PROOFS, i.documentType)], [["پایان نمایندگی", "Authority ends on"], day(i.expirationDate)], [["توضیحات", "Description"], i.description]] as Row[]) : []),
      ] },
      contact: { brief: [n("0" + c.mobile), c.email], list: [
        [["تلفن همراه", "Mobile number"], n("0" + c.mobile)], [["ایمیل", "Email"], c.email], [["تلفن ثابت", "Landline"], n([c.cityPrefix, c.tel].filter(Boolean).join(" "))], [["کشور", "Country"], name(c.country)], [["استان", "Province"], name(c.province)], [["شهر", "City"], name(c.city)], [["بخش", "District"], name(c.section)], [["خیابان", "Street"], c.remnantAddress], [["کوچه", "Alley"], c.alley], [["پلاک", "Building number"], n(c.plaque)], [["کد پستی", "Postal code"], n(c.postalCode)],
      ] },
      work: { brief: [w.job ? w.job.title : "", w.companyName], list: [
        [["عنوان شغل", "Job title"], w.job ? w.job.title : ""], [["شرح شغل", "Job description"], w.jobDescription], [["سمت", "Position"], w.position], [["شروع به کار", "Start date"], day(w.employmentDate)], [["شرکت یا موسسه", "Company"], w.companyName], [["نشانی محل کار", "Workplace address"], w.companyAddress], [["کد پستی محل کار", "Workplace postal code"], n(w.companyPostalCode)], [["ایمیل محل کار", "Workplace email"], w.companyEmail], [["تلفن محل کار", "Workplace phone"], n([w.companyCityPrefix, w.companyPhone].filter(Boolean).join(" "))], [["دورنگار", "Fax"], n([w.companyFaxPrefix, w.companyFax].filter(Boolean).join(" "))],
      ] },
      finances: { brief: [opt(KNOWLEDGE, m.tradingKnowledgeLevel), a?.bank ? a.bank.name : ""], list: [
        [["آشنایی با بازار", "Financial knowledge"], opt(KNOWLEDGE, m.tradingKnowledgeLevel)], [["معاملات سال آینده", "Trading next year"], opt(TRADES, m.transactionLevel)], [["ارزش دارایی ها", "Value of assets"], money(m.assetsValue, ["ریال", "rials"])], [["درآمد ماهانه", "Monthly income"], money(m.inComingAverage, ["ریال", "rials"])], [["بورس و فرابورس", "Tehran stock markets"], money(m.sExchangeTransaction, ["میلیون ریال", "million rials"])], [["بورس های کالایی", "Commodity markets"], money(m.cExchangeTransaction, ["میلیون ریال", "million rials"])], [["بورس های خارجی", "Foreign markets"], money(m.outExchangeTransaction, ["هزار دلار", "thousand dollars"])], [["کارگزاری های قبلی", "Previous brokers"], m.financialBrokers.map((x) => x.title).join("، ")],
        ...m.accounts.flatMap((x): Row[] => [[["بانک", "Bank"], name(x.bank)], [["شعبه", "Branch"], [x.branchName, n(x.branchCode), name(x.branchCity)].filter(Boolean).join("، ")], [["نوع حساب", "Account type"], opt(ACCOUNT_TYPES, x.type)], [["شماره حساب", "Account number"], n(x.accountNumber)], [["شبا", "IBAN (Sheba)"], x.sheba && "IR" + x.sheba]]),
      ] },
      agreements: { brief: [t(["هر پنج سند امضا شده", "All five documents signed"])], list: [] },
      exam: { brief: [t(["گذرانده شده", "Passed"])], list: [] },
      documents: { brief: [branch], list: [[["مرکز پذیرش", "Branch"], branch], [["راه آشنایی", "How you heard about us"], opt(HEARD_FROM, String(br?.informedBy?.id ?? ""))]] },
    };
  };
  const finish = () => {
    if (!agreed) return setTries(tries + 1);
    void submit(async () => {
      await api("POST", "/users/clientConfirm", {});
      await app.advance("review");
    });
  };
  const list = data.data && rows(), q = fold(find);
  const has = (...x: string[]) => x.some((s) => fold(s).includes(q));
  // A search for a stage's name keeps all its answers; otherwise only the matching ones.
  const shown = list ? STAGES.slice(0, 7).map((s) => {
    const whole = !q || has(t(s.title)), r = list[s.id];
    return { s, ...r, list: whole ? r.list : r.list.filter(([l, v]) => has(t(l), v)), hit: whole || r.brief.some((b) => has(b)) };
  }).filter((x) => x.hit || x.list.length) : [];
  return (
    <StageScreen bar={list && <><Back /><p /><HoldButton icon="shield" ready={agreed} busy={busy} onConfirm={finish}>{t(["برای ثبت نهایی نگه دارید", "Hold to complete registration"])}</HoldButton></>}>
      {!list ? <Loading error={data.error} retry={data.reload} /> : <>
        {tries > 0 && !agreed && <ErrorSummary again={tries} issues={[{ id: "agree", text: t(["درستی اطلاعات را تایید کنید.", "Confirm that your information is correct."]) }]} />}
        <section className="sum">
          <header><h2>{t(["خلاصه اطلاعات شما", "Your information summary"])}</h2><SearchExpand value={find} onChange={setFind} label={["جستجو در پاسخ ها", "Search your answers"]} /><button type="button" className="txt" aria-expanded={all} onClick={() => setAll(!all)}>{all ? t(["نمایش کوتاه", "Show less"]) : t(["نمایش همه پاسخ ها", "Show all answers"])}</button></header>
          {shown.map(({ s, brief, list: answers }) => (
            <div className="row8" key={s.id}>
              <div><Icon name={s.icon} /><h3>{t(s.title)}</h3><p>{brief.filter(Boolean).join(" · ")}</p>
                <button type="button" className="txt" onClick={() => app.open(s.id, true)}>{s.id === "agreements" || s.id === "exam" ? t(["مشاهده", "View"]) : t(["ویرایش", "Edit"])}<span className="sr"> {t(s.title)}</span></button></div>
              {(all || q) && answers.length > 0 && <dl>{answers.map(([l, v], i) => <div key={i}><dt>{t(l)}</dt><dd>{v || <span className="opt">{t(["وارد نشده", "Not given"])}</span>}</dd></div>)}</dl>}
            </div>
          ))}
          {q && !shown.length && <p className="none">{t(["پاسخی با این عبارت پیدا نشد.", "No answer matches that."])}</p>}
          <div className={"row8" + (tries && !agreed ? " bad" : "")}><label className="ch"><input type="checkbox" id="agree" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /><span>{t(["تایید می کنم اطلاعات بالا درست و کامل است.", "I confirm that the information above is correct and complete."])}</span></label></div>
        </section>
        <p className="msg info"><Icon name="info" size={20} /><span>{t(["پس از ثبت نهایی نمی توانید این اطلاعات را در برنامه تغییر دهید.", "After you complete the registration you can’t change this information in the app."])}</span></p>
      </>}
    </StageScreen>
  );
}
