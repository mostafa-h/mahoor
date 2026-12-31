import type { DrawingName, IconName } from "@/components/art";
import type { Text } from "./i18n";
import { reached, type Profile, type Session, type UserState } from "./types";

export type StageId = "identity" | "contact" | "work" | "finances" | "agreements" | "exam" | "documents" | "review";
/** "start" comes before the eight stages; "sejam" and "done" come after them. */
export type Place = "start" | StageId | "sejam" | "done";

type Stage = { id: StageId; icon: IconName; art: DrawingName; doneAt: UserState; title: Text; lead: Text };
export const STAGES: Stage[] = [
  { id: "identity", icon: "person", art: "identity", doneAt: "UserInfo", title: ["مشخصات فردی", "Personal identity"], lead: ["این مشخصات پایه پرونده شماست. آن ها را مطابق شناسنامه بنویسید.", "These details form the foundation of your profile. Enter them as they appear on your birth certificate."] },
  { id: "contact", icon: "pin", art: "contact", doneAt: "UserInfo", title: ["نشانی و تماس", "Contact & address"], lead: ["از این راه ها با شما تماس می گیریم.", "Where you live and how we can reach you."] },
  { id: "work", icon: "bag", art: "work", doneAt: "FinancialInfo", title: ["سابقه شغلی", "Professional details"], lead: ["درباره شغل فعلی و محل کار خود بگویید.", "Tell us about your current job and workplace."] },
  { id: "finances", icon: "chart", art: "finances", doneAt: "FinancialInfo", title: ["دانش و اطلاعات مالی", "Financial profile"], lead: ["میزان آشنایی شما با بازار و حساب بانکی تسویه.", "Your familiarity with the market, and the bank account used for payments."] },
  { id: "agreements", icon: "pen", art: "agreements", doneAt: "ContractSigned", title: ["قراردادها", "Agreements"], lead: ["هر سند را بخوانید و تایید کنید، سپس با کد پیامکی امضا کنید.", "Read and accept each document, then sign with a code sent to your phone."] },
  { id: "exam", icon: "cap", art: "exam", doneAt: "Exam", title: ["آزمون معاملات برخط", "Online trading exam"], lead: ["به هر ۱۵ پرسش پاسخ دهید. می توانید پیش از ارسال پاسخ ها را تغییر دهید.", "Answer all 15 questions. You can change your answers until you submit."] },
  { id: "documents", icon: "id", art: "documents", doneAt: "AuthorisationBranches", title: ["مدارک", "Documents"], lead: ["تصویر مدارک را بارگذاری و مرکز پذیرش را انتخاب کنید.", "Upload pictures of your documents and choose a branch."] },
  { id: "review", icon: "shield", art: "review", doneAt: "WaitingForConfirmation", title: ["بازبینی نهایی", "Final review"], lead: ["پیش از ثبت نهایی، اطلاعات خود را بررسی کنید.", "Check your information before submitting your registration."] },
];
export const stageIndex = (p: Place) => STAGES.findIndex((s) => s.id === p);

/** Where the server says the customer should be now. Same order of checks as the current app. */
export function placeFor(p: Profile, s: Session): Place {
  if (p.enableExam === true) return "exam";
  if (p.enableUpload === true) return "documents";
  switch (p.userState) {
    case "ProfileCreated": return !s.status && s.claimedSpecialAccount === undefined ? "start" : "identity";
    case "UserInfo": return "work";
    case "FinancialInfo": return "agreements";
    case "ContractSigned": return "exam";
    case "Exam":
    case "DocumentUploaded": return "documents";
    case "AuthorisationBranches": return "review";
    case "WaitingForConfirmation": return s.isAuthorizedInSejam ? "done" : "sejam";
    default: return "start";
  }
}

export type Ready = { identity?: boolean; work?: boolean };
/** "identity" and "work" are the first halves of two forms the server accepts whole, so they can be finished before the server knows. */
export function stageStatus(id: StageId, p: Profile, s: Session, ready: Ready): "done" | "open" | "locked" {
  const server = placeFor(p, s);
  if (server === id) return id in ready && ready[id as keyof Ready] ? "done" : "open";
  if (id === "exam" && p.enableExam) return "open";
  if (reached(p.userState, STAGES[stageIndex(id)].doneAt)) return "done";
  if ((id === "contact" && server === "identity" && ready.identity) || (id === "finances" && server === "work" && ready.work)) return "open";
  return "locked";
}
