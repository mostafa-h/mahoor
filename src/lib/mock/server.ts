/**
 * A pretend server, so the whole app runs with invented data and no network.
 * Any password, captcha or SMS code works, except 0000, which shows the error.
 */
import { loadJson, saveJson } from "../storage";
import { reached, USER_STATES, type BasicInfo, type FinancialInfo, type Profile, type ServerAccount, type Session, type UserState } from "../types";
import { SPECIAL_BRANCH } from "../options";
import { EXAM } from "@/content/pasargad/exam";

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Answer = [status: number, body: Any];

export const COUNTRIES = [{ id: 1, name: "ایران" }, { id: 2, name: "ترکیه" }, { id: 3, name: "آلمان" }];
const PROVINCES: Any = { 1: [{ id: 1, name: "تهران" }, { id: 2, name: "اصفهان" }, { id: 3, name: "فارس" }], 2: [{ id: 21, name: "استانبول" }], 3: [{ id: 31, name: "برلین" }] };
const CITIES: Any = {
  1: [{ id: 101, name: "تهران" }, { id: 102, name: "ری" }, { id: 103, name: "شمیرانات" }], 2: [{ id: 201, name: "اصفهان" }, { id: 202, name: "کاشان" }],
  3: [{ id: 301, name: "شیراز" }, { id: 302, name: "مرودشت" }], 21: [{ id: 2101, name: "استانبول" }], 31: [{ id: 3101, name: "برلین" }],
};
const ALL_CITIES: Any[] = Object.values(CITIES).flat() as Any[];
const JOBS = ["کارمند", "مهندس", "پزشک", "معلم", "دانشجو", "سایر"].map((title, i) => ({ id: i + 1, title }));
const BANKS = ["بانک پاسارگاد", "بانک ملی", "بانک ملت", "بانک دی"].map((name, i) => ({ id: i + 1, name }));
const BRANCHES = ["تهران اصلی", "شعبه اصفهان", "شعبه شیراز"].map((name, i) => ({ id: i + 1, name }));
const BROKERS = ["کارگزاری نمونه یک", "کارگزاری نمونه دو"].map((title, i) => ({ id: i + 1, title }));

export const sampleBasic = (): BasicInfo => ({
  mobile: "9120000000",
  educationLevel: "3",
  privatePerson: { firstName: "نمونه", lastName: "آزمایشی", fatherName: "فرضی", shNumber: "1234", serial: "123456", seriShChar: "الف", seriSh: "12", birthDate: "1990-05-15T00:00:00.000Z", gender: "Female", placeOfIssue: { id: 101, name: "تهران" }, placeOfBirth: { id: 301, name: "شیراز" } },
  addresses: [{ country: COUNTRIES[0], province: PROVINCES[1][0], city: CITIES[1][0], section: { id: 1011, name: "مرکزی" }, remnantAddress: "خیابان نمونه", alley: "کوچه اول", plaque: "10", postalCode: "1111111111", email: "demo@example.com", cityPrefix: "021", tel: "11111111" }],
  stockCode: "12345",
  stockCodeChar: "نمو",
});
export const sampleFinancial = (): FinancialInfo => ({
  jobInfo: { job: JOBS[1], jobDescription: "", employmentDate: "2015-03-21T00:00:00.000Z", companyName: "شرکت نمونه", position: "کارشناس", companyAddress: "تهران، خیابان نمونه", companyPhone: "22222222", companyCityPrefix: "021", companyPostalCode: "2222222222", companyFax: "33333333", companyFaxPrefix: "021", companyEmail: "office@example.com" },
  financialInfo: { tradingKnowledgeLevel: "Medium", assetsValue: "5000000000", transactionLevel: "Two", inComingAverage: "300000000", sExchangeTransaction: "100", cExchangeTransaction: "50", outExchangeTransaction: "", financialBrokers: [BROKERS[0]] },
  accounts: [{ _id: "acc-1", accountNumber: "1111.222.3333333.1", type: "ShortTermAccount", sheba: "IR000000000000000000000001", bankId: 1, bankName: BANKS[0].name, branchCode: "100", branchName: "شعبه نمونه", branchCityId: 101, branchCityName: "تهران", isDefault: true }],
});

type User = Profile & { id: string; sejamReceived: boolean; basic: BasicInfo | null; financial: FinancialInfo | null; answers: Any[] | null; docs: Record<string, { mimetype: string; file: string }>; branch: Any | null };
export type Settings = { sejam: "none" | "registered" | "failed"; failExam: boolean };
type Db = { users: Record<string, User>; current: string; settings: Settings };

const KEY = "nexus-mock";
const DEMO_ID = "1111111111";
const empty = (): Db => ({ users: {}, current: DEMO_ID, settings: { sejam: "none", failExam: false } });
let db: Db | null = null;
let expired = false;
const store = () => (db ??= loadJson<Db>(KEY) ?? empty());
const save = () => saveJson(KEY, store());

function create(id: string, mobile = "9120000000"): User {
  return (store().users[id] = { id, userData: id, userState: "ProfileCreated", mobile, enableExam: false, enableUpload: false, registerByLink: false, claimedSpecialAccount: undefined, payment: 0, sejamInsertDate: null, sejamReceived: false, basic: null, financial: null, answers: null, docs: {}, branch: null });
}
const user = () => store().users[store().current] ?? create(store().current);
const advance = (u: User, s: UserState) => {
  if (!reached(u.userState, s)) u.userState = s;
};

/* ---------- used by the demo panel ---------- */
export const settings = () => store().settings;
export function setSettings(patch: Partial<Settings>) {
  Object.assign(store().settings, patch);
  save();
}
export function resetMock() {
  db = empty();
  expired = false;
  save();
}
export const expireSession = () => {
  expired = true;
};
export function patchUser(patch: Partial<User>) {
  Object.assign(user(), patch);
  save();
}
/** Moves the customer to a state and fills in whatever they must already have submitted. */
export function jumpTo(state: UserState) {
  const u = user();
  Object.assign(u, { userState: state, enableExam: false, enableUpload: false, payment: 0, sejamInsertDate: null });
  if (USER_STATES.indexOf(state) > 0) u.basic ??= sampleBasic();
  if (reached(state, "FinancialInfo")) u.financial ??= sampleFinancial();
  if (reached(state, "Exam")) u.answers ??= EXAM.map((_, i) => ({ qNumber: i + 1, answer: "1" }));
  if (reached(state, "DocumentUploaded")) for (const d of ["1", "2"]) u.docs[d] ??= sampleDoc(d);
  if (reached(state, "AuthorisationBranches")) u.branch ??= { brokerBranch: BRANCHES[0], informedBy: { id: 1, description: "" } };
  if (state === "ProfileCreated") u.claimedSpecialAccount = undefined;
  else u.claimedSpecialAccount ??= false;
  save();
}

const base64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
export const sampleDoc = (n: string) => ({
  mimetype: "image/svg+xml",
  file: base64(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250"><rect width="400" height="250" fill="#D9E8E2"/><rect x="20" y="20" width="360" height="210" fill="none" stroke="#114C5A" stroke-width="3" stroke-dasharray="8 6"/><text x="200" y="125" font-family="sans-serif" font-size="26" text-anchor="middle" fill="#172B36">SAMPLE ${n}, NOT A REAL ID</text></svg>`),
});
const captcha = (code: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="130" height="46" viewBox="0 0 130 46"><rect width="130" height="46" fill="#D9E8E2"/><path d="M0 32Q34 6 64 26T130 14" stroke="#718387" fill="none"/><text x="65" y="32" text-anchor="middle" font-family="monospace" font-size="26" letter-spacing="5" fill="#172B36">${code}</text></svg>`;

const session = (u: User): Session & Any => {
  const s = settings().sejam;
  return { status: u.sejamReceived, jwt: "mock-" + u.id, userState: u.userState, isAuthorizedInSejam: s === "registered", sejamEnqFailed: s === "failed", sejamStatus: s === "registered" ? { status: "SEJAMI", error: false } : { status: "INIT", error: s === "failed" }, claimedSpecialAccount: u.claimedSpecialAccount };
};

const ok = (message: unknown, more: Any = {}): Answer => [200, { status: 200, message, ...more }];
const bad = (error: string, status = 400): Answer => [status, { status, error }];
const byId = (list: Any[], id: unknown) => list.find((x) => String(x.id) === String(id));
const EDITABLE_AFTER_SEJAM = ["email", "stockCode", "alley", "plaque", "companyEmail", "companyFax"];
const locks = (u: User) => ({ notFilledInSejam: u.sejamReceived ? EDITABLE_AFTER_SEJAM : [] });

function saveBasic(u: User, b: Any) {
  const p = b.privatePerson;
  u.basic = { ...b, privatePerson: { ...p, placeOfIssue: byId(ALL_CITIES, p.placeOfIssue) ?? "", placeOfBirth: byId(ALL_CITIES, p.placeOfBirth) ?? "" } } as BasicInfo;
  if (b.mobile) u.mobile = String(b.mobile);
  advance(u, "UserInfo");
  return ok("اطلاعات پایه ثبت شد");
}
const account = (a: Any, i: number, old?: ServerAccount): ServerAccount => {
  const bank = byId(BANKS, a.bank), city = byId(ALL_CITIES, a.branchCity);
  return { _id: a._id ?? old?._id ?? "acc-" + (i + 1), accountNumber: a.accountNumber, type: a.type, sheba: "IR" + String(a.sheba ?? "").replace("IR", ""), bankId: bank?.id, bankName: bank?.name, branchCode: a.branchCode, branchName: a.branchName, branchCityId: city?.id, branchCityName: city?.name, isDefault: i === 0 };
};
function saveFinancial(u: User, b: Any) {
  const old = u.financial?.accounts ?? [];
  u.financial = { jobInfo: b.jobInfo, financialInfo: b.financialInfo, accounts: (b.accounts as Any[]).map((a, i) => account(a, i, old[i])) };
  advance(u, "FinancialInfo");
  return ok("اطلاعات مالی ثبت شد");
}
const readFile = (f: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1]);
    r.onerror = rej;
    r.readAsDataURL(f);
  });

type Handler = (x: { u: User; b: Any; p: string[] }) => Answer | Promise<Answer>;
const routes: [string, RegExp, Handler][] = [
  ["GET", /^\/users\/captcha$/, () => { const c = String(1000 + Math.floor(Math.random() * 9000)); return [200, { status: 200, data: captcha(c), txtEnc: "mock-" + c }]; }],
  ["POST", /^\/users\/login$/, ({ b }) => {
    if (b.captcha === "0000") return bad("کد امنیتی اشتباه است");
    if (b.password === "0000") return bad("نام کاربری یا کلمه عبور اشتباه است");
    expired = false;
    store().current = b.username;
    return [200, { ...session(user()), message: "خوش آمدید" }];
  }],
  ["POST", /^\/users\/logout$/, () => ok("خروج انجام شد")],
  ["POST", /^\/users\/sendSms(Registration)?$/, ({ b }) => (b.captcha === "0000" ? bad("Invalid captcha") : ok("کد تاییدیه ارسال شد"))],
  ["POST", /^\/users\/register$/, ({ b }) => {
    if (b.captcha === "0000") return bad("کد امنیتی اشتباه است");
    if (b.otp === "0000") return bad("کد تاییدیه اشتباه است");
    create(b.uniqueIdentifier, b.mobile);
    return ok("ثبت نام با موفقیت انجام شد. اکنون وارد شوید");
  }],
  ["POST", /^\/users\/changePassword$/, ({ b }) => (b.otp === "0000" ? bad("کد تاییدیه اشتباه است") : ok("کلمه عبور تغییر کرد"))],

  ["GET", /^\/users\/getUserProfile$/, ({ u }) => ok({ userData: u.id, userState: u.userState, mobile: "0" + u.mobile, enableExam: u.enableExam, enableUpload: u.enableUpload, registerByLink: u.registerByLink, claimedSpecialAccount: u.claimedSpecialAccount, payment: u.payment, sejamInsertDate: u.sejamInsertDate })],
  ["POST", /^\/users\/otp\/\d$/, () => ok("کد تاییدیه ارسال شد", { activeOtp: false })],
  ["GET", /^\/users\/getUserSejam\/(.*)$/, ({ u, p }) => {
    if (p[0] === "00000") return bad("کد تاییدیه اشتباه است");
    Object.assign(u, { sejamReceived: true, basic: u.basic ?? sampleBasic(), financial: u.financial ?? sampleFinancial() });
    return ok("اطلاعات دریافت شد");
  }],
  ["POST", /^\/users\/claimSpecialAccount\/([12])$/, ({ u, p }) => { u.claimedSpecialAccount = p[0] === "1"; return ok("ثبت شد"); }],
  ["GET", /^\/payment\/paymentToken\/.+$/, () => ok({ paymentToken: "mock-payment" })],
  ["GET", /^\/users\/existsInEntryNode\/([^/]+)\/(.+)$/, ({ p }) => (p[1] === "0000" ? bad("کد تاییدیه اشتباه است") : [200, { status: 200, existence: false, issuerOtp: "mock-otp" }])],
  ["POST", /^\/users\/registerInSejam\/.+$/, ({ u }) => { u.sejamInsertDate = new Date().toISOString(); return ok("ثبت شد"); }],

  ["GET", /^\/users\/getBasicInfo$/, ({ u }) => ok({ addresses: [], ...u.basic, uniqueIdentifier: u.id, mobile: u.mobile, ...locks(u) })],
  ["POST", /^\/users\/(register|update)BasicInfo$/, ({ u, b }) => saveBasic(u, b)],
  ["GET", /^\/users\/getFinancialInfo$/, ({ u }) => ok({ accounts: [], ...u.financial, ...locks(u) })],
  ["POST", /^\/users\/(register|update)FinancialInfo$/, ({ u, b }) => saveFinancial(u, b)],
  ["POST", /^\/users\/editAccount$/, ({ u, b }) => { if (u.financial) u.financial.accounts = u.financial.accounts?.map((a, i) => (a._id === b._id ? account(b, i, a) : a)); return ok("حساب بانکی به روز شد"); }],
  ["POST", /^\/users\/confirmCustomerDepositNumber$/, ({ u, b }) => {
    const special = { ...sampleFinancial().accounts![0], _id: "acc-special", type: "SpecialAccount", accountNumber: b.depositNumber };
    u.financial = { ...u.financial, accounts: [special] };
    return [200, { status: 200, MessageCode: 701, Message: "حساب سپرده ویژه تایید شد" }];
  }],

  ["POST", /^\/users\/signContractOTP$/, () => ok("کد تاییدیه ارسال شد")],
  ["POST", /^\/users\/signContract$/, ({ u, b }) => { if (b.otp === "0000") return bad("کد تاییدیه اشتباه است"); advance(u, "ContractSigned"); return ok("قراردادها تایید شد"); }],
  ["GET", /^\/users\/examResult$/, ({ u }) => ok({ answer: u.answers ?? undefined })],
  ["POST", /^\/users\/examCheck$/, ({ u, b }) => {
    u.answers = b.examDtos;
    if (settings().failExam) return [200, { status: 406, error: "متاسفانه حد نصاب قبولی در آزمون را کسب نکردید. لطفا دوباره تلاش نمایید." }];
    u.enableExam = false;
    advance(u, "Exam");
    return [200, { status: 200, score: 90 }];
  }],
  ["GET", /^\/users\/attachment\/download\/[^/]+\/(\d)$/, ({ u, p }) => (u.docs[p[0]] ? [200, u.docs[p[0]]] : bad("مدرکی یافت نشد", 404))],
  ["POST", /^\/users\/attachment\/files\/(\d)$/, async ({ u, p, b }) => { const f = (b as FormData).get("file") as File; u.docs[p[0]] = { mimetype: f.type, file: await readFile(f) }; return ok("مدرک بارگذاری شد"); }],
  ["POST", /^\/users\/attachment\/delete\/(\d)$/, ({ u, p }) => { delete u.docs[p[0]]; return ok("مدرک حذف شد"); }],
  ["POST", /^\/users\/disableUpload$/, ({ u }) => { u.enableUpload = false; return ok("ثبت شد"); }],
  ["GET", /^\/users\/authorizationBranch$/, ({ u }) => ok(u.branch ?? {})],
  ["POST", /^\/users\/saveUserBranch$/, ({ u, b }) => { u.branch = { brokerBranch: byId([...BRANCHES, SPECIAL_BRANCH], b.bid) ?? BRANCHES[0], informedBy: { id: b.informedById, description: b.description } }; advance(u, "AuthorisationBranches"); return ok("ثبت شد"); }],
  ["POST", /^\/users\/clientConfirm$/, ({ u }) => { advance(u, "WaitingForConfirmation"); return ok("تایید شد"); }],

  ["GET", /^\/basicInfo\/countries$/, () => ok(COUNTRIES)],
  ["GET", /^\/basicInfo\/provinces\/(\d+)$/, ({ p }) => ok(PROVINCES[p[0]] ?? [])],
  ["GET", /^\/basicInfo\/cities$/, () => ok(ALL_CITIES)],
  ["GET", /^\/basicInfo\/cities\/\d+\/(\d+)$/, ({ p }) => ok(CITIES[p[0]] ?? [])],
  ["GET", /^\/basicInfo\/getSections\/\d+\/\d+\/(\d+)$/, ({ p }) => ok([{ id: +p[0] * 10 + 1, name: "مرکزی" }, { id: +p[0] * 10 + 2, name: "حومه" }])],
  ["GET", /^\/basicInfo\/jobs$/, () => ok(JOBS)],
  ["GET", /^\/basicInfo\/banks$/, () => ok(BANKS)],
  ["GET", /^\/basicInfo\/financialBrokers$/, () => ok(BROKERS)],
  ["GET", /^\/basicInfo\/brokerBranch$/, () => ok({ brokerBranches: BRANCHES })],
];
const OPEN = /^\/(basicInfo\/|users\/(captcha|login|logout|register|sendSms|sendSmsRegistration|changePassword)$)/;

export async function respond(method: string, path: string, body?: unknown): Promise<Answer> {
  await new Promise((r) => setTimeout(r, 120));
  if (expired && !OPEN.test(path)) return bad("نشست شما منقضی شده است", 401);
  for (const [m, re, run] of routes) {
    const hit = m === method && path.match(re);
    if (hit) {
      const answer = await run({ u: user(), b: (body ?? {}) as Any, p: hit.slice(1).map(decodeURIComponent) });
      if (!save()) return bad("حافظه مرورگر پر است. فایل کوچک تری انتخاب کنید.");
      return JSON.parse(JSON.stringify(answer));
    }
  }
  return bad("Not in the mock server: " + method + " " + path, 404);
}
