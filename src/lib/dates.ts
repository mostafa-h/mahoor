import { toLatin, toPersian, type Lang } from "./i18n";

/** Days are plain "YYYY-MM-DD" Gregorian strings. The screen shows Jalali dates in Persian and Gregorian in English. */
export type Day = string;
export type Parts = { y: number; m: number; d: number };
export const DAY_MS = 86_400_000;

const jalaliFormat = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" });
export const ms = (day: Day) => Date.parse(day + "T00:00:00Z");
export const toDay = (t: number): Day => new Date(t).toISOString().slice(0, 10);
export function today(): Day {
  const d = new Date();
  return toDay(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}

export function partsOf(day: Day, lang: Lang): Parts {
  if (lang === "en") {
    const [y, m, d] = day.split("-").map(Number);
    return { y, m, d };
  }
  const p = Object.fromEntries(jalaliFormat.formatToParts(ms(day)).map((x) => [x.type, parseInt(x.value, 10)]));
  return { y: p.year, m: p.month, d: p.day };
}

/** Returns null when the date does not exist in that calendar. */
export function fromParts({ y, m, d }: Parts, lang: Lang): Day | null {
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
  if (lang === "en") {
    if (y < 1000 || y > 9999) return null;
    const day = toDay(Date.UTC(y, m - 1, d));
    return partsOf(day, "en").d === d && partsOf(day, "en").m === m ? day : null;
  }
  if (y < 1200 || y > 1600) return null;
  // The Jalali year starts around 21 March: guess the day, then correct for leap years.
  const guess = Date.UTC(y + 621, 2, 21) + ((m <= 6 ? (m - 1) * 31 : 186 + (m - 7) * 30) + d - 1) * DAY_MS;
  for (const shift of [0, -1, 1, -2, 2]) {
    const day = toDay(guess + shift * DAY_MS);
    const p = partsOf(day, "fa");
    if (p.y === y && p.m === m && p.d === d) return day;
  }
  return null;
}

export const daysIn = (y: number, m: number, lang: Lang) => [31, 30, 29, 28].find((d) => fromParts({ y, m, d }, lang))!;

export function showDay(day: Day | null | undefined, lang: Lang): string {
  if (!day || Number.isNaN(ms(day))) return "";
  const { y, m, d } = partsOf(day, lang);
  const s = `${y}/${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}`;
  return lang === "fa" ? toPersian(s) : s;
}

export function readDay(text: string, lang: Lang): Day | null {
  const m = toLatin(text).trim().match(/^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/);
  return m && fromParts({ y: +m[1], m: +m[2], d: +m[3] }, lang);
}

const monthFormat = {
  en: new Intl.DateTimeFormat("en", { timeZone: "UTC", month: "short" }),
  fa: new Intl.DateTimeFormat("fa-u-ca-persian", { timeZone: "UTC", month: "long" }),
};
export const monthName = (m: number, lang: Lang) => monthFormat[lang].format(ms(fromParts({ y: lang === "fa" ? 1400 : 2020, m, d: 1 }, lang)!));
export const WEEK = { en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], fa: ["ش", "ی", "د", "س", "چ", "پ", "ج"] };
/** Column of the first day of a month. The Persian week starts on Saturday. */
export const column = (day: Day, lang: Lang) => (new Date(ms(day)).getUTCDay() + (lang === "fa" ? 1 : 0)) % 7;
