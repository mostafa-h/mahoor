"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "fa";
/** [Persian, English] */
export type Text = readonly [fa: string, en: string];

const FA = "۰۱۲۳۴۵۶۷۸۹";
export const toLatin = (s: string) => s.replace(/[۰-۹]/g, (c) => String(FA.indexOf(c))).replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)));
export const toPersian = (s: string) => s.replace(/\d/g, (c) => FA[+c]);

type I18n = { lang: Lang; setLang: (l: Lang) => void; t: (x: Text) => string; n: (x: string | number) => string };
const Ctx = createContext<I18n | null>(null);
const KEY = "nexus-lang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>("en");
  useEffect(() => {
    if (localStorage.getItem(KEY) === "fa") set("fa");
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    localStorage.setItem(KEY, l);
    set(l);
  }, []);
  const value = useMemo<I18n>(
    () => ({ lang, setLang, t: (x) => x[lang === "fa" ? 0 : 1], n: (x) => (lang === "fa" ? toPersian(String(x)) : String(x)) }),
    [lang, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLang needs LangProvider");
  return c;
}
