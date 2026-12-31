"use client";
import { useState } from "react";
import { AppProvider, useApp } from "@/lib/app";
import { LangProvider, useLang } from "@/lib/i18n";
import { Auth } from "./auth";
import { Button, Loading, Screen, Shell } from "./shell";
import { Agreements } from "./stages/agreements";
import { BasicStage } from "./stages/basic";
import { Documents } from "./stages/documents";
import { Exam } from "./stages/exam";
import { FinancialStage } from "./stages/financial";
import { Done, Sejam } from "./stages/finish";
import { Review } from "./stages/review";
import { Start } from "./stages/start";

function Current() {
  const app = useApp(), { t } = useLang();
  const [skipped, setSkipped] = useState(false);
  if (app.status === "loading") return <main id="main"><Loading retry={app.retry} /></main>;
  if (app.status === "offline") {
    return (
      <Screen tag={["بدون ارتباط", "Offline"]} title={["به سرور وصل نشدیم", "We can’t reach the server"]} lead={["ورود شما محفوظ است. اینترنت را بررسی کنید.", "You’re still signed in. Check your internet connection."]} art="contact" caption={["ارتباط", "Connection"]} bar={<><p /><Button onClick={app.retry}>{t(["تلاش دوباره", "Try again"])}</Button></>}>
        <p>{t(["اطلاعاتی که در سرور ثبت شده از بین نرفته است.", "Nothing that was saved on the server is lost."])}</p>
      </Screen>
    );
  }
  if (app.status === "out") return <Auth />;
  const key = app.place + app.version;
  switch (app.place) {
    case "start": return <Start key={key} />;
    case "identity":
    case "contact": return <BasicStage key={key} part={app.place} />;
    case "work":
    case "finances": return <FinancialStage key={key} part={app.place} />;
    case "agreements": return <Agreements key={key} />;
    case "exam": return <Exam key={key} />;
    case "documents": return <Documents key={key} />;
    case "review": return <Review key={key} />;
    case "sejam": return skipped ? <Done /> : <Sejam key={key} onSkip={() => setSkipped(true)} />;
    case "done": return <Done />;
  }
}

export function NexusApp() {
  return <LangProvider><AppProvider><Shell><Current /></Shell></AppProvider></LangProvider>;
}
