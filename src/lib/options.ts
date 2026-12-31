import type { Text } from "./i18n";

export type Option = readonly [value: string, label: Text, note?: Text];

/* The values are the server's. Do not change them. */
export const GENDERS: Option[] = [["Female", ["زن", "Female"]], ["Male", ["مرد", "Male"]]];
export const CERT_LETTERS: Option[] = ["الف", "ب", "ل", "د", "ر", "1", "2", "3", "4", "9", "10", "11"].map((c) => [c, [c, c]] as const);
export const EDUCATION: Option[] = [
  ["1", ["دیپلم", "High school"]],
  ["2", ["کاردانی", "Associate degree"]],
  ["3", ["کارشناسی", "Bachelor’s degree"]],
  ["4", ["کارشناسی ارشد", "Master’s degree"]],
  ["5", ["دکترا", "Doctorate"]],
];
export const KNOWLEDGE: Option[] = [
  ["VeryLow", ["بسیار کم", "Very low"], ["تازه شروع کرده ام", "I’m just getting started"]],
  ["Low", ["کم", "Low"], ["با چند مفهوم پایه آشنا هستم", "I know a few basics"]],
  ["Medium", ["متوسط", "Medium"], ["اصول اولیه را می دانم", "I know the fundamentals"]],
  ["Good", ["خوب", "Good"], ["رفتار بازار را می شناسم", "I understand market dynamics"]],
  ["Excellent", ["عالی", "Excellent"], ["دانش گسترده ای دارم", "I have extensive knowledge"]],
];
export const TRADES: Option[] = [
  ["One", ["کمتر از ۲۵۰ میلیون ریال", "Under 250 million rials"]],
  ["Two", ["بین ۲۵۰ تا ۱۰۰۰ میلیون ریال", "250 to 1,000 million rials"]],
  ["Three", ["بین ۱۰۰۰ تا ۵۰۰۰ میلیون ریال", "1,000 to 5,000 million rials"]],
  ["Four", ["بین ۵۰۰۰ تا ۱۰۰۰۰ میلیون ریال", "5,000 to 10,000 million rials"]],
  ["Five", ["بیش از ۱۰۰۰۰ میلیون ریال", "Over 10,000 million rials"]],
];
export const PROOFS: Option[] = [
  ["PowerOfAttorney", ["وکالت نامه رسمی", "Official power of attorney"]],
  ["WardenCert", ["شناسنامه ولی و شخص تحت ولایت", "Birth certificates of the parent and the child"]],
  ["GuardianLetter", ["قیم نامه رسمی", "Official guardianship letter"]],
  ["Recommendation", ["معرفی نامه نماینده شخص حقوقی", "Introduction letter for a company’s representative"]],
  ["Other", ["سایر موارد به موجب قوانین و مقررات", "Other, as the regulations allow"]],
];
export const ACCOUNT_TYPES: Option[] = [
  ["ShortTermAccount", ["کوتاه مدت", "Short-term"]],
  ["CurrentAccount", ["جاری", "Current"]],
  ["SavingAccount", ["قرض الحسنه", "Interest-free savings"]],
  ["SpecialAccount", ["حساب سپرده ویژه", "Special deposit"]],
];
/** The server stores the position in this list, starting at 1. */
export const HEARD_FROM: Option[] = (
  [
    ["تبلیغات شعب بانک پاسارگاد", "Advert in a Bank Pasargad branch"],
    ["سایت بانک پاسارگاد", "Bank Pasargad website"],
    ["دوستان و آشنایان", "Friends or family"],
    ["همکاران", "Colleagues"],
    ["نمایشگاه ها", "Exhibitions"],
    ["کانال های تلگرامی", "Telegram channels"],
    ["اینستاگرام", "Instagram"],
    ["سایر", "Other"],
  ] as Text[]
).map((t, i) => [String(i + 1), t] as const);
export const SEJAM_STATUS: Record<string, Text> = {
  INIT: ["وضعیت اولیه", "Started"],
  SUCCESSPAYMENT: ["پرداخت موفق", "Paid"],
  POLICYACCEPTED: ["تعهدات", "Terms accepted"],
  PENDINGVALIDATION: ["استعلام اطلاعات", "Details being checked"],
  INVALIDINFORMATION: ["اطلاعات نامعتبر", "Details not valid"],
  TRACECODE: ["کد پیگیری", "Tracking code issued"],
  SEJAMI: ["سجامی", "Registered"],
  SUSPEND: ["معلق", "Suspended"],
  DEAD: ["فوت شده", "Deceased"],
  SEMISEJAMI: ["سجامی ناقص به دلیل نقص مدارک احراز هویت", "Incomplete, identity documents missing"],
};
/** The branch the server uses for people who opened the bank's special account. */
export const SPECIAL_BRANCH = { id: 96142296, name: "سپرده ویژه" };
export const optionText = (list: Option[], value: string | undefined) => list.find((o) => o[0] === value)?.[1];
