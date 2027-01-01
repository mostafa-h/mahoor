"use client";
import { useState } from "react";
import { EXAM } from "@/content/pasargad/exam";
import { api, get } from "@/lib/api";
import { useApp, useData } from "@/lib/app";
import { useLang } from "@/lib/i18n";
import { reached } from "@/lib/types";
import { Note } from "../fields";
import { ErrorSummary } from "../form";
import { Glide } from "../motion";
import { Back, Button, Loading, StageScreen } from "../shell";
import { useSubmit } from "./shared";

type Answers = Record<string, string>;

export function Exam() {
  const app = useApp(), { t, n, lang } = useLang(), { busy, submit } = useSubmit();
  const passed = reached(app.profile!.userState, "Exam") && app.profile!.enableExam !== true;
  const data = useData(async () => {
    const r = await get<{ answer?: { qNumber: number | string; answer: number | string }[] }>("/users/examResult");
    const old = Object.fromEntries((r?.answer ?? []).filter((a) => +a.qNumber <= EXAM.length).map((a) => [String(a.qNumber), String(a.answer)]));
    setAnswers({ ...old, ...(passed ? {} : app.draft<Answers>("exam")) });
    return true;
  });
  const [answers, setAnswers] = useState<Answers>({});
  const [tries, setTries] = useState(0);
  const [failed, setFailed] = useState("");
  const missing = EXAM.map((_, i) => String(i + 1)).filter((k) => !answers[k]);

  const answer = (k: string, v: string) => {
    const next = { ...answers, [k]: v };
    setAnswers(next);
    app.setDraft("exam", next);
    app.setSave("saved");
  };
  const send = () => {
    if (missing.length) return setTries(tries + 1);
    void submit(async () => {
      setFailed("");
      try {
        const r = await api("POST", "/users/examCheck", { uniqueIdentifier: app.profile!.userData, examDtos: EXAM.map((_, i) => ({ qNumber: String(i + 1), answer: answers[i + 1] })) });
        if (r.score) app.notify(t([`شما به ${n(String(r.score))} درصد سوالات درست پاسخ دادید.`, `You answered ${r.score}% of the questions correctly.`]));
      } catch (e) {
        const m = app.fail(e);
        if (m) { setFailed(m); window.scrollTo(0, 0); }
        return;
      }
      app.setDraft("exam", null);
      await app.advance("exam");
    });
  };
  return (
    <StageScreen bar={data.data && <><Back /><p>{t([`${n(EXAM.length - missing.length)} از ${n(EXAM.length)} پاسخ داده شده`, `${EXAM.length - missing.length} of ${EXAM.length} answered`])}</p>{passed ? <Button busy={busy} onClick={() => void submit(() => app.advance("exam"))}>{t(["ادامه", "Continue"])}</Button> : <Button busy={busy} onClick={send}>{t(["ثبت پاسخ ها", "Submit answers"])}</Button>}</>}>
      {!data.data ? <Loading error={data.error} retry={data.reload} /> : <>
        {failed && <div className="wide" role="alert"><Note kind="stop"><b>{t(["آزمون پذیرفته نشد", "You didn’t pass this time"])}</b>{failed}</Note></div>}
        {tries > 0 && missing.length > 0 && <ErrorSummary key={tries} issues={missing.map((k) => ({ id: "q" + k, text: t([`به پرسش ${n(k)} پاسخ دهید.`, `Answer question ${k}.`]) }))} />}
        {passed && <Note kind="good">{t(["آزمون را گذرانده اید. این ها پاسخ های شماست.", "You have passed the exam. These are your answers."])}</Note>}
        {lang === "en" && <Note>The exam is in Persian only.</Note>}
        {EXAM.map((x, i) => {
          const k = String(i + 1);
          return (
            <section className="group q" key={k} lang="fa" dir="rtl">
              <fieldset id={"q" + k} disabled={passed} className={"f" + (tries && !answers[k] ? " bad" : "")}>
                <legend className="lab"><b className="qn">{n(k)}</b><span>{x.q}</span></legend>
                <div className="choices one">{(["a", "b", "c", "d"] as const).map((o, j) => <label className="ch" key={o}><input type="radio" name={"q" + k} checked={answers[k] === String(j + 1)} onChange={() => answer(k, String(j + 1))} /><span>{x[o]}</span></label>)}<Glide to=".ch:has(:checked)" on={answers[k]} /></div>
              </fieldset>
            </section>
          );
        })}
      </>}
    </StageScreen>
  );
}
