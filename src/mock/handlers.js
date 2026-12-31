/**
 * Fake answers for every endpoint the screens call.
 * A handler returns [httpStatus, body].
 *
 * Any captcha or SMS code is accepted, except "0000", which triggers the error path.
 */
import {
  ALL_CITIES, BANKS, BROKER_BRANCHES, COUNTRIES, EDITABLE_AFTER_SEJAM, JOBS,
  captchaSvg, citiesOf, provincesOf, sampleAccount, sampleAnswers, sampleBasic,
  sampleDocument, sampleFinancial, sectionsOf
} from "./data";
import {
  ALL_DOCS, advance, createUser, currentUser, profileOf, save, sessionOf, settings, signIn
} from "./db";

const WRONG = "0000";
const ok = (message, extra) => [200, { status: 200, message, ...extra }];
const fail = (error, status = 400) => [status, { status, error }];
const badCaptcha = body => String(body.captcha) === WRONG;
const byId = (list, id) => list.find(item => String(item.id) === String(id));

/** Files uploaded in this page session, kept out of localStorage because of its size limit. */
const uploads = {};

let sessionExpired = false;
export const expireSession = () => { sessionExpired = true; };

const place = value => (value && typeof value === "object" ? value : byId(ALL_CITIES, value) || "");

function saveBasic(user, body) {
  user.basic = {
    ...body,
    privatePerson: {
      ...body.privatePerson,
      placeOfIssue: place(body.privatePerson && body.privatePerson.placeOfIssue),
      placeOfBirth: place(body.privatePerson && body.privatePerson.placeOfBirth)
    }
  };
  if (body.mobile) user.mobile = String(body.mobile);
}

/** The forms send bank and city IDs, but read names back. */
function toAccount(sent, index, previous) {
  const old = (previous || [])[index] || {};
  const bank = byId(BANKS, sent.bank) || {};
  const city = byId(ALL_CITIES, sent.branchCity) || {};
  return {
    _id: sent._id || old._id || "acc-" + (index + 1),
    accountNumber: sent.accountNumber,
    type: sent.type,
    sheba: "IR" + String(sent.sheba || "").replace("IR", ""),
    bankId: bank.id,
    bankName: bank.name,
    branchCode: sent.branchCode,
    branchName: sent.branchName,
    branchCityId: city.id,
    branchCityName: city.name,
    isDefault: index === 0
  };
}

function saveFinancial(user, body) {
  const previous = user.financial && user.financial.accounts;
  user.financial = {
    jobInfo: body.jobInfo,
    financialInfo: body.financialInfo,
    accounts: (body.accounts || []).map((account, i) => toAccount(account, i, previous))
  };
}

/** Data from Sejam locks the fields that Sejam filled in. */
const notFilled = user => ({ notFilledInSejam: user.sejamReceived ? EDITABLE_AFTER_SEJAM : [] });

const basicOf = user =>
  user.basic || (settings().prefill || user.sejamReceived ? sampleBasic(settings().agent) : { addresses: [] });

const financialOf = user =>
  user.financial || (settings().prefill || user.sejamReceived ? sampleFinancial() : { accounts: [] });

/** The confirmation page prints dates exactly as the server sends them. */
const jalali = iso => {
  const date = new Date(iso);
  return iso && !isNaN(date) ? date.toLocaleDateString("fa-IR-u-nu-latn") : iso;
};

const withJalali = (part, field) => part && { ...part, [field]: jalali(part[field]) };

const docsOf = user => user.docs || (settings().prefill ? ALL_DOCS() : {});

const smsSent = ({ body }) => (badCaptcha(body) ? fail("Invalid captcha") : ok("کد تاییدیه ارسال شد"));

const routes = [
  // --- sign-in, registration, password ---
  ["GET", "/users/captcha", () => {
    const code = String(1000 + Math.floor(Math.random() * 9000));
    return [200, { status: 200, data: captchaSvg(code), txtEnc: "mock-captcha" }];
  }],
  ["POST", "/users/login", ({ body }) => {
    if (badCaptcha(body)) return fail("کد امنیتی اشتباه است");
    if (body.password === WRONG) return fail("نام کاربری یا کلمه عبور اشتباه است");
    sessionExpired = false;
    return [200, { ...sessionOf(signIn(String(body.username))), message: "خوش آمدید" }];
  }],
  ["POST", "/users/logout", () => ok("خروج انجام شد")],
  ["POST", "/users/sendSmsRegistration", smsSent],
  ["POST", "/users/sendSms", smsSent],
  ["POST", "/users/register", ({ body }) => {
    if (badCaptcha(body)) return fail("کد امنیتی اشتباه است");
    if (body.otp === WRONG) return fail("کد تاییدیه اشتباه است");
    createUser(String(body.uniqueIdentifier), String(body.mobile));
    return ok("ثبت نام با موفقیت انجام شد. اکنون وارد شوید");
  }],
  ["POST", "/users/changePassword", ({ body }) =>
    body.otp === WRONG ? fail("کد تاییدیه اشتباه است") : ok("کلمه عبور تغییر کرد")],

  // --- profile and Sejam ---
  ["GET", "/users/getUserProfile", ({ user }) => ok(profileOf(user))],
  ["POST", "/users/otp/:type", () => ok("کد تاییدیه ارسال شد", { activeOtp: false })],
  ["GET", "/users/getUserSejam/:otp", ({ user, params }) => {
    if (params.otp === WRONG) return fail("کد تاییدیه اشتباه است");
    user.sejamReceived = true;
    return ok("اطلاعات دریافت شد");
  }],
  ["POST", "/users/claimSpecialAccount/:type", ({ user, params }) => {
    user.claimedSpecialAccount = params.type === "1";
    return ok("ثبت شد");
  }],
  ["GET", "/payment/paymentToken/:id", () => ok({ paymentToken: "mock-payment-token" })],
  ["GET", "/users/existsInEntryNode/:mobile/:otp", ({ params }) =>
    params.otp === WRONG
      ? fail("کد تاییدیه اشتباه است")
      : [200, { status: 200, existence: false, issuerOtp: "mock-issuer-otp" }]],
  ["POST", "/users/registerInSejam/:otp", ({ user }) => {
    user.sejamInsertDate = new Date().toISOString();
    return ok("ثبت شد");
  }],

  // --- step 1: basic info ---
  ["GET", "/users/getBasicInfo", ({ user }) =>
    ok({ ...basicOf(user), uniqueIdentifier: user.id, mobile: user.mobile, ...notFilled(user) })],
  ["POST", "/users/registerBasicInfo", ({ user, body }) => {
    saveBasic(user, body);
    advance(user, "UserInfo");
    return ok("اطلاعات پایه ثبت شد");
  }],
  ["POST", "/users/updateBasicInfo", ({ user, body }) => {
    saveBasic(user, body);
    advance(user, "UserInfo");
    return ok("اطلاعات پایه به روز شد");
  }],

  // --- step 2: financial info ---
  ["GET", "/users/getFinancialInfo", ({ user }) => ok({ ...financialOf(user), ...notFilled(user) })],
  ["POST", "/users/registerFinancialInfo", ({ user, body }) => {
    saveFinancial(user, body);
    advance(user, "FinancialInfo");
    return ok("اطلاعات مالی ثبت شد");
  }],
  ["POST", "/users/updateFinancialInfo", ({ user, body }) => {
    saveFinancial(user, body);
    advance(user, "FinancialInfo");
    return ok("اطلاعات مالی به روز شد");
  }],
  ["POST", "/users/editAccount", ({ user, body }) => {
    const financial = financialOf(user);
    financial.accounts = financial.accounts.map((account, i) =>
      account._id === body._id ? toAccount(body, i, financial.accounts) : account);
    user.financial = financial;
    return ok("حساب بانکی به روز شد");
  }],
  ["POST", "/users/confirmCustomerDepositNumber", ({ user, body }) => {
    const financial = financialOf(user);
    financial.accounts = financial.accounts
      .filter(account => account.type !== "SpecialAccount")
      .concat({ ...sampleAccount("acc-special"), type: "SpecialAccount", accountNumber: String(body.depositNumber), isDefault: false });
    user.financial = financial;
    return [200, { status: 200, MessageCode: 701, Message: "حساب سپرده ویژه تایید شد" }];
  }],

  // --- step 3: contracts ---
  ["POST", "/users/signContractOTP", () => ok("کد تاییدیه ارسال شد")],
  ["POST", "/users/signContract", ({ user, body }) => {
    if (body.otp === WRONG) return fail("کد تاییدیه اشتباه است");
    advance(user, "ContractSigned");
    return ok("قراردادها تایید شد");
  }],

  // --- step 4: exam ---
  ["GET", "/users/examResult", ({ user }) =>
    ok({ answer: user.answers || (settings().prefill ? sampleAnswers() : undefined) })],
  ["POST", "/users/examCheck", ({ user, body }) => {
    user.answers = body.examDtos;
    if (settings().failExam) {
      return [200, { status: 406, error: "متاسفانه حد نصاب قبولی در آزمون را کسب نکردید. لطفا دوباره تلاش نمایید." }];
    }
    user.enableExam = false;
    advance(user, "Exam");
    return [200, { status: 200, score: 90 }];
  }],

  // --- step 5: documents and branch ---
  ["GET", "/users/attachment/download/:id/:docType", ({ user, params }) => {
    if (!docsOf(user)[params.docType]) return fail("مدرکی یافت نشد", 404);
    return [200, uploads[user.id + "/" + params.docType] || sampleDocument(params.docType)];
  }],
  ["POST", "/users/attachment/files/:docType", ({ user, params, body }) => {
    user.docs = { ...docsOf(user), [params.docType]: true };
    if (body.file) uploads[user.id + "/" + params.docType] = body.file;
    return ok("مدرک بارگذاری شد");
  }],
  ["POST", "/users/attachment/delete/:docType", ({ user, params }) => {
    user.docs = { ...docsOf(user), [params.docType]: false };
    delete uploads[user.id + "/" + params.docType];
    return ok("مدرک حذف شد");
  }],
  ["POST", "/users/disableUpload", ({ user }) => {
    user.enableUpload = false;
    return ok("ثبت شد");
  }],
  ["GET", "/users/authorizationBranch", ({ user }) => {
    if (user.branch) return ok(user.branch);
    const filled = settings().prefill || user.registerByLink || user.claimedSpecialAccount;
    return ok(filled ? { brokerBranch: BROKER_BRANCHES[0], informedBy: { id: 1, description: "" } } : {});
  }],
  ["POST", "/users/saveUserBranch", ({ user, body }) => {
    user.branch = {
      brokerBranch: byId(BROKER_BRANCHES, body.bid) || BROKER_BRANCHES[0],
      informedBy: { id: body.informedById, description: body.description }
    };
    user.docs = docsOf(user);
    advance(user, "AuthorisationBranches");
    return ok("ثبت شد");
  }],

  // --- step 6: final confirmation ---
  ["GET", "/users/getClientDetails", ({ user }) => {
    const basic = user.basic || sampleBasic(settings().agent);
    const financial = user.financial || sampleFinancial();
    return ok({
      ...basic,
      ...financial,
      privatePerson: withJalali(basic.privatePerson, "birthDate"),
      agentDto: withJalali(basic.agentDto, "expirationDate"),
      jobInfo: withJalali(financial.jobInfo, "employmentDate"),
      uniqueIdentifier: user.id,
      mobile: user.mobile
    });
  }],
  ["POST", "/users/clientConfirm", ({ user }) => {
    advance(user, "WaitingForConfirmation");
    return ok("تایید شد");
  }],

  // --- reference lists ---
  ["GET", "/basicInfo/countries", () => ok(COUNTRIES)],
  ["GET", "/basicInfo/provinces/:country", ({ params }) => ok(provincesOf(params.country))],
  ["GET", "/basicInfo/cities", () => ok(ALL_CITIES)],
  ["GET", "/basicInfo/cities/:country/:province", ({ params }) => ok(citiesOf(params.province))],
  ["GET", "/basicInfo/getSections/:country/:province/:city", ({ params }) => ok(sectionsOf(params.city))],
  ["GET", "/basicInfo/jobs", () => ok(JOBS)],
  ["GET", "/basicInfo/banks", () => ok(BANKS)],
  ["GET", "/basicInfo/brokerBranch", () => ok({ brokerBranches: BROKER_BRANCHES })]
];

const PUBLIC = /^\/(basicInfo\/|users\/(captcha|login|logout|register|sendSms|sendSmsRegistration|changePassword)$)/;
const BACKEND = /^\/(users|basicInfo|payment|rest|auth\/login)(\/|$)/;

function match(pattern, path) {
  const wanted = pattern.split("/");
  const got = path.split("/");
  if (wanted.length !== got.length) return null;
  const params = {};
  for (let i = 0; i < wanted.length; i++) {
    if (wanted[i][0] === ":") params[wanted[i].slice(1)] = decodeURIComponent(got[i]);
    else if (wanted[i] !== got[i]) return null;
  }
  return params;
}

/** True for backend calls, which must never leave the browser in mock mode. */
export const isBackendCall = (method, path) =>
  BACKEND.test(path) && !(method === "GET" && path === "/auth/login");

export function respond(method, path, body) {
  if (sessionExpired && !PUBLIC.test(path)) {
    return fail("نشست شما منقضی شده است", 401);
  }
  for (const [routeMethod, pattern, handler] of routes) {
    const params = routeMethod === method && match(pattern, path);
    if (params) {
      const result = handler({ params, body: body || {}, user: currentUser() });
      save();
      return result;
    }
  }
  console.warn("[mock] no fake answer for", method, path);
  return fail("Not mocked: " + method + " " + path, 404);
}
