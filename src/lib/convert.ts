import { toLatin } from "./i18n";
import type { BasicInfo, FinancialInfo, Ref, ServerAccount } from "./types";

type Loose = Record<string, unknown>;
const text = (v: unknown) => (v == null ? "" : String(v));
const ref = (v: unknown): Ref | "" => (v && typeof v === "object" && "id" in v ? (v as Ref) : "");
const tehran = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" });

/** Server times become the calendar day they fall on in Iran, whatever the customer's own time zone is. */
export function dayFrom(v: unknown): string {
  if (!v) return "";
  const t = Date.parse(toLatin(String(v)));
  return Number.isNaN(t) ? "" : tehran.format(t);
}
/** Noon in Iran, so the day stays the same after the server converts it to UTC. */
export const dayTo = (day: string) => (day ? `${day}T12:00:00+03:30` : "");

export function identityFrom(b: BasicInfo) {
  const p = b.privatePerson ?? {}, a = b.agentDto;
  return {
    firstName: text(p.firstName), lastName: text(p.lastName), fatherName: text(p.fatherName), gender: text(p.gender), birthDate: dayFrom(p.birthDate), placeOfBirth: ref(p.placeOfBirth),
    shNumber: text(p.shNumber), serial: text(p.serial), seriShChar: text(p.seriShChar), seriSh: text(p.seriSh), placeOfIssue: ref(p.placeOfIssue),
    educationLevel: text(b.educationLevel), stockCodeChar: text(b.stockCodeChar), stockCode: text(b.stockCode),
    hasAgent: !!a?.firstName, agentType: a?.type2 ?? "Real", agentFirstName: text(a?.firstName), agentLastName: text(a?.lastName), agentId: text(a?.uniqueIdentifier), documentType: text(a?.documentType), description: text(a?.description), expirationDate: dayFrom(a?.expirationDate),
  };
}
export type Identity = ReturnType<typeof identityFrom>;

export function contactFrom(b: BasicInfo) {
  const a = b.addresses?.[0] ?? {};
  return {
    mobile: text(b.mobile).replace(/^0/, ""), email: text(a.email), cityPrefix: text(a.cityPrefix), tel: text(a.tel),
    country: ref(a.country), province: ref(a.province), city: ref(a.city), section: ref(a.section),
    remnantAddress: text(a.remnantAddress), alley: text(a.alley), plaque: text(a.plaque), postalCode: text(a.postalCode),
  };
}
export type Contact = ReturnType<typeof contactFrom>;

const pair = (r: Ref | "") => (r ? { id: r.id, name: r.name } : "");
export function basicBody(i: Identity, c: Contact): Loose {
  return {
    mobile: c.mobile,
    educationLevel: i.educationLevel,
    privatePerson: { firstName: i.firstName.trim(), lastName: i.lastName.trim(), fatherName: i.fatherName.trim(), shNumber: i.shNumber, serial: i.serial, seriShChar: i.seriShChar, seriSh: i.seriSh, birthDate: dayTo(i.birthDate), gender: i.gender, placeOfIssue: i.placeOfIssue ? i.placeOfIssue.id : "", placeOfBirth: i.placeOfBirth ? i.placeOfBirth.id : "" },
    addresses: [{ country: pair(c.country), province: pair(c.province), city: pair(c.city), section: pair(c.section), remnantAddress: c.remnantAddress.trim(), alley: c.alley.trim(), plaque: c.plaque, postalCode: c.postalCode, email: c.email.trim(), cityPrefix: c.cityPrefix, tel: c.tel }],
    stockExchangeName: "StockExchange",
    stockCode: i.stockCode,
    stockCodeChar: i.stockCodeChar,
    ...(i.hasAgent ? { agentDto: { firstName: i.agentFirstName.trim(), lastName: i.agentLastName.trim(), uniqueIdentifier: i.agentId, type2: i.agentType, documentType: i.documentType, expirationDate: dayTo(i.expirationDate), description: i.description.trim() } } : {}),
  };
}

export function workFrom(f: FinancialInfo) {
  const j = f.jobInfo ?? {};
  return {
    job: (j.job?.id ? j.job : "") as { id: number; title: string } | "", jobDescription: text(j.jobDescription), position: text(j.position), companyName: text(j.companyName), employmentDate: dayFrom(j.employmentDate),
    companyAddress: text(j.companyAddress), companyPostalCode: text(j.companyPostalCode), companyEmail: text(j.companyEmail), companyCityPrefix: text(j.companyCityPrefix), companyPhone: text(j.companyPhone), companyFaxPrefix: text(j.companyFaxPrefix), companyFax: text(j.companyFax),
  };
}
export type Work = ReturnType<typeof workFrom>;

export const newAccount = () => ({ key: Math.random().toString(36).slice(2), _id: "", fixed: false, type: "", bank: "" as Ref | "", branchName: "", branchCode: "", branchCity: "" as Ref | "", accountNumber: "", sheba: "" });
export type Account = ReturnType<typeof newAccount>;
const accountFrom = (a: ServerAccount): Account => ({
  key: a._id ?? a.sheba ?? newAccount().key, _id: a._id ?? "", fixed: a.type === "SpecialAccount",
  type: text(a.type), bank: a.bankId ? { id: a.bankId, name: text(a.bankName) } : "", branchName: text(a.branchName), branchCode: text(a.branchCode), branchCity: a.branchCityId ? { id: a.branchCityId, name: text(a.branchCityName) } : "", accountNumber: text(a.accountNumber), sheba: text(a.sheba).replace(/^IR/, ""),
});

export function financesFrom(f: FinancialInfo) {
  const m = f.financialInfo ?? {};
  return {
    tradingKnowledgeLevel: text(m.tradingKnowledgeLevel), transactionLevel: text(m.transactionLevel), assetsValue: text(m.assetsValue), inComingAverage: text(m.inComingAverage),
    sExchangeTransaction: text(m.sExchangeTransaction), cExchangeTransaction: text(m.cExchangeTransaction), outExchangeTransaction: text(m.outExchangeTransaction),
    financialBrokers: m.financialBrokers || [], accounts: (f.accounts ?? []).map(accountFrom),
  };
}
export type Finances = ReturnType<typeof financesFrom>;

const accountBody = (a: Account) => ({ accountNumber: a.accountNumber, type: a.type, sheba: a.sheba, bank: a.bank ? a.bank.id : "", branchCode: a.branchCode, branchName: a.branchName.trim(), branchCity: a.branchCity ? a.branchCity.id : "" });
export function financialBody(w: Work, f: Finances): Loose {
  return {
    jobInfo: { employmentDate: dayTo(w.employmentDate), companyName: w.companyName.trim(), companyAddress: w.companyAddress.trim(), companyPostalCode: w.companyPostalCode, companyEmail: w.companyEmail.trim(), companyCityPrefix: w.companyCityPrefix, companyPhone: w.companyPhone, position: w.position.trim(), companyFaxPrefix: w.companyFaxPrefix, companyFax: w.companyFax, job: w.job && { id: w.job.id, title: w.job.title }, jobDescription: w.jobDescription.trim() },
    financialInfo: { assetsValue: f.assetsValue, inComingAverage: f.inComingAverage, sExchangeTransaction: f.sExchangeTransaction, cExchangeTransaction: f.cExchangeTransaction, outExchangeTransaction: f.outExchangeTransaction, transactionLevel: f.transactionLevel, tradingKnowledgeLevel: f.tradingKnowledgeLevel, financialBrokers: f.financialBrokers.map((b) => ({ id: b.id, title: b.title })) },
    accounts: f.accounts.map(accountBody),
  };
}
/** Accounts the server already has are changed one by one, before the rest is saved. */
export const changedAccounts = (now: Account[], before: Account[]) =>
  now.filter((a) => a._id && !a.fixed && JSON.stringify(accountBody(a)) !== JSON.stringify(accountBody(before.find((b) => b._id === a._id) ?? a))).map((a) => ({ _id: a._id, ...accountBody(a) }));
