import { z } from "zod";
import { set, type FieldErrors, type FieldValues, type Resolver } from "react-hook-form";
import type { Text } from "./i18n";
import { today } from "./dates";

/* ---------- the server's formats, copied from the current app ---------- */
const PERSIAN = /^[\u0600-\u06FF\s]+$/;
const PERSIAN_PARENTHESES = /^[\u0600-\u06FF\s()]+$/;
const PERSIAN_DIGITS = /^[\u0600-\u06FF\s0-9]+$/;
const ADDRESS = /^[\u0600-\u06FF\s\-,.0-9]+$/;
const REPEATED = /([ !@#$%^&*()_+\-=[\]{};'،:"\\|,.<>/?])\1+/;
const EMAIL = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

/** Messages are short codes; errorText() turns them into a sentence in the current language. */
const required = () => z.string({ error: "required" }).trim().min(1, "required");
const optional = (s: z.ZodType) => z.union([z.literal(""), s], { error: (i) => (i as unknown as { errors?: { message: string }[][] }).errors?.[1]?.[0]?.message ?? "format" });
const digits = (max: number, min = 0) => required().regex(/^\d+$/, "digits").refine((v) => v.length <= max && v.length >= min, min === max ? `exact:${max}` : min ? `between:${min}-${max}` : `max:${max}`);
const persian = (max: number, re = PERSIAN) => required().regex(re, re === PERSIAN ? "persian" : re === ADDRESS ? "address" : re === PERSIAN_DIGITS ? "persianDigits" : "persianParentheses").max(max, `max:${max}`);
const email = () => required().max(100, "max:100").regex(EMAIL, "email");
const choice = () => z.string({ error: "choose" }).min(1, "choose");
const reference = () => z.looseObject({ id: z.number() }, { error: "choose" });
const day = () => required().regex(/^\d{4}-\d\d-\d\d$/, "date");
const amount = () => optional(z.string().regex(/^\d+$/, "digits"));
const areaCode = () => required().regex(/^\d+$/, "digits").max(3, "max:3").refine((v) => v !== "000" && (v.length !== 3 || v[0] === "0"), "areaCode");

export const mobile = () => required().regex(/^\d+$/, "digits").refine((v) => v[0] !== "0", "noZero").refine((v) => v.length === 10, "exact:10");
export const nationalId = () => digits(10, 10);
export const code = () => required();
export const password = () =>
  required().refine((v) => !/[\u0600-\u06FF]/.test(v), "passwordPersian").refine((v) => v.length >= 8, "passwordLength")
    .refine((v) => /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v) && !/[ !@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(v), "passwordMix");
export { required, choice, reference };

/* ---------- one schema per stage ---------- */
export const identityShape = {
  firstName: persian(40), lastName: persian(50), fatherName: persian(50),
  gender: choice(), birthDate: day().refine((d) => d <= today(), "future"), placeOfBirth: reference(),
  shNumber: digits(10), serial: digits(6), seriShChar: choice(), seriSh: optional(digits(2)), placeOfIssue: reference(),
  educationLevel: choice(),
  stockCodeChar: optional(persian(5)), stockCode: optional(digits(5, 5)),
  hasAgent: z.boolean(), agentType: z.string(), agentFirstName: z.string(), agentLastName: z.string(), agentId: z.string(), documentType: z.string(), description: z.string(), expirationDate: z.string(),
};
/** Asked only when someone else signs for the customer. */
export const agentShape = (legal: boolean) => ({
  agentFirstName: persian(40), agentLastName: persian(50), agentId: legal ? digits(11, 11) : digits(10, 10), documentType: choice(), description: required(), expirationDate: day(),
});
export const contactShape = {
  mobile: mobile(), email: email(), cityPrefix: areaCode(), tel: digits(8, 8),
  country: reference(), province: reference(), city: reference(), section: z.unknown(),
  remnantAddress: persian(100, ADDRESS).refine((v) => !REPEATED.test(v), "repeated"), alley: persian(50, PERSIAN_DIGITS), plaque: digits(30), postalCode: digits(10, 10),
};
export const workShape = {
  job: z.looseObject({ id: z.number(), title: z.string() }, { error: "choose" }), jobDescription: z.string(),
  position: optional(persian(60)), companyName: optional(persian(100)), employmentDate: optional(day()),
  companyAddress: required().max(300, "max:300"), companyPostalCode: digits(10, 10), companyEmail: email(),
  companyCityPrefix: digits(3, 2), companyPhone: digits(8, 4), companyFaxPrefix: optional(digits(3, 2)), companyFax: optional(digits(8, 4)),
};
export const OTHER_JOB = "سایر";
export const accountShape = {
  type: choice(), bank: reference(), branchName: persian(100, PERSIAN_PARENTHESES), branchCode: digits(20), branchCity: reference(),
  accountNumber: required().regex(/^[\d.]+$/, "account").refine((v) => !v.includes(".."), "account").max(20, "max:20"),
  sheba: digits(24, 24),
};
export const financesShape = {
  tradingKnowledgeLevel: choice(), transactionLevel: choice(),
  assetsValue: amount(), inComingAverage: amount(), sExchangeTransaction: amount(), cExchangeTransaction: amount(), outExchangeTransaction: amount(),
  financialBrokers: z.unknown(),
  accounts: z.array(z.looseObject({})).min(1, "noAccount"),
};

/* ---------- running them ---------- */
type Shape = Record<string, z.ZodType>;
type Issues = Record<string, string>;
export function check(values: Record<string, unknown>, shape: Shape, prefix = "", skip: (field: string) => boolean = () => false): Issues {
  const out: Issues = {};
  for (const [field, rule] of Object.entries(shape)) {
    if (skip(field)) continue;
    const r = rule.safeParse(values[field]);
    if (!r.success) out[prefix + field] = r.error.issues[0].message;
  }
  return out;
}

export const checkIdentity = (v: Record<string, unknown>, skip?: (f: string) => boolean): Issues => ({
  ...check(v, identityShape, "", skip),
  ...(v.stockCodeChar && !v.stockCode ? { stockCode: "required" } : {}),
  ...(v.hasAgent ? check(v, agentShape(v.agentType === "Legal"), "", skip) : {}),
});
export const checkContact = (v: Record<string, unknown>, skip?: (f: string) => boolean) => check(v, contactShape, "", skip);
export const checkWork = (v: Record<string, unknown>, skip?: (f: string) => boolean): Issues => ({
  ...check(v, workShape, "", skip),
  ...(((v.job || {}) as { title?: string }).title === OTHER_JOB && !skip?.("jobDescription") ? check(v, { jobDescription: persian(100) }) : {}),
});
export const checkFinances = (v: Record<string, unknown>, skip?: (f: string) => boolean): Issues => ({
  ...check(v, financesShape, "", skip),
  // An account that came from Sejam or the bank is shown as it is and cannot be typed over.
  ...Object.assign({}, ...(((skip?.("accounts") ? [] : v.accounts) ?? []) as Record<string, unknown>[]).map((a, i) => (a.fixed ? {} : check(a, accountShape, `accounts.${i}.`)))),
});

export function resolver<T extends FieldValues>(run: (v: T) => Issues): Resolver<T> {
  return async (values) => {
    const errors: FieldErrors<T> = {};
    const issues = Object.entries(run(values));
    for (const [path, message] of issues) set(errors, path, { type: "rule", message });
    return issues.length ? { values: {}, errors } : { values, errors: {} };
  };
}

const TEXTS: Record<string, (label: string, arg: string) => Text> = {
  required: (l) => [`«${l}» را وارد کنید.`, `Enter “${l}”.`],
  choose: (l) => [`برای «${l}» یک گزینه انتخاب کنید.`, `Choose an option for “${l}”.`],
  persian: () => ["لطفا فقط از حروف فارسی استفاده کنید.", "Use Persian letters only."],
  persianParentheses: () => ["لطفا فقط از حروف فارسی و پرانتز استفاده کنید.", "Use Persian letters and brackets only."],
  persianDigits: () => ["لطفا فقط از حروف فارسی و عدد استفاده کنید.", "Use Persian letters and numbers only."],
  address: () => ["لطفا از حروف فارسی، عدد، نقطه، ویرگول و خط تیره استفاده کنید.", "Use Persian letters, numbers, full stops, commas and dashes."],
  repeated: () => ["علامت یا فاصله تکراری را حذف کنید.", "Remove the repeated space or symbol."],
  digits: () => ["فقط عدد وارد کنید.", "Use numbers only."],
  exact: (_, n) => [`باید دقیقا ${n} رقم باشد.`, `This must be exactly ${n} digits.`],
  between: (_, n) => [`باید بین ${n.replace("-", " تا ")} رقم باشد.`, `This must be ${n.replace("-", " to ")} digits.`],
  max: (_, n) => [`حداکثر ${n} نویسه مجاز است.`, `Use ${n} characters or fewer.`],
  email: () => ["نشانی ایمیل را مانند name@example.com وارد کنید.", "Enter an email like name@example.com."],
  noZero: () => ["شماره را بدون صفر اول وارد کنید.", "Leave out the first zero."],
  areaCode: () => ["کد شهر سه رقمی با صفر شروع می شود، مانند 021.", "A three-digit area code starts with 0, for example 021."],
  date: () => ["تاریخ را به شکل سال/ماه/روز وارد کنید.", "Enter the date as year/month/day."],
  future: () => ["تاریخ نمی تواند در آینده باشد.", "The date can’t be in the future."],
  account: () => ["شماره حساب فقط شامل عدد و نقطه است، بدون دو نقطه پشت سر هم.", "Use numbers and single dots only."],
  noAccount: () => ["یک حساب بانکی اضافه کنید.", "Add a bank account."],
  format: () => ["این مقدار صحیح نیست.", "This doesn’t look right."],
  passwordPersian: () => ["کلمه عبور نباید حروف فارسی داشته باشد.", "Use English letters in the password."],
  passwordLength: () => ["کلمه عبور باید حداقل ۸ نویسه باشد.", "Use at least 8 characters."],
  passwordMix: () => ["از حروف کوچک و بزرگ انگلیسی و عدد استفاده کنید، بدون فاصله و علامت.", "Use small and capital letters and a number, with no spaces or symbols."],
  match: () => ["دو کلمه عبور یکسان نیستند.", "The two passwords don’t match."],
};
export const errorText = (message: string, label: string): Text => {
  const [name, arg = ""] = message.split(":");
  return (TEXTS[name] ?? TEXTS.format)(label, arg);
};
