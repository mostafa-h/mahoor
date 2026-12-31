/**
 * The fake server's memory. Saved in localStorage so progress survives a reload.
 */
import { sampleAnswers, sampleBasic, sampleFinancial, BROKER_BRANCHES } from "./data";

const KEY = "mahoor-mock-db";

/** Server-side registration states, in the order a customer passes them. */
export const STATES = [
  "ProfileCreated",
  "UserInfo",
  "FinancialInfo",
  "ContractSigned",
  "Exam",
  "DocumentUploaded",
  "AuthorisationBranches",
  "WaitingForConfirmation"
];

export const DEFAULT_ID = "1111111111";

const defaultSettings = () => ({
  sejam: "none", // none | registered | failed
  prefill: true,
  agent: false,
  failExam: false
});

let db = load();

function load() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY));
    if (saved && saved.users && saved.settings) {
      return saved;
    }
  } catch (e) {
    // Unreadable data: start again.
  }
  return { users: {}, current: DEFAULT_ID, settings: defaultSettings() };
}

export function save() {
  window.localStorage.setItem(KEY, JSON.stringify(db));
}

export function reset() {
  db = { users: {}, current: DEFAULT_ID, settings: defaultSettings() };
  save();
}

export const settings = () => db.settings;

export function setSettings(patch) {
  Object.assign(db.settings, patch);
  save();
}

export function createUser(id, mobile) {
  db.users[id] = {
    id,
    mobile: mobile || "9120000000",
    userState: "ProfileCreated",
    enableExam: false,
    enableUpload: false,
    registerByLink: false,
    claimedSpecialAccount: undefined,
    sejamReceived: false,
    sejamInsertDate: null,
    payment: 0,
    basic: null,
    financial: null,
    answers: null,
    docs: null,
    branch: null
  };
  return db.users[id];
}

export function findUser(id) {
  return db.users[id] || createUser(id);
}

export function signIn(id) {
  db.current = id;
  const user = findUser(id);
  save();
  return user;
}

export const currentUser = () => findUser(db.current);

export function advance(user, state) {
  if (STATES.indexOf(state) > STATES.indexOf(user.userState)) {
    user.userState = state;
  }
}

export const ALL_DOCS = () =>
  [1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((docs, n) => ({ ...docs, [n]: true }), {});

/** Fill in whatever a customer in this state must already have submitted. */
export function completeUpTo(user, state) {
  const reached = STATES.indexOf(state);
  user.userState = state;
  if (reached >= 1 && !user.basic) user.basic = sampleBasic(db.settings.agent);
  if (reached >= 2 && !user.financial) user.financial = sampleFinancial();
  if (reached >= 4 && !user.answers) user.answers = sampleAnswers();
  if (reached >= 5 && !user.docs) user.docs = ALL_DOCS();
  if (reached >= 6 && !user.branch) {
    user.branch = { brokerBranch: BROKER_BRANCHES[0], informedBy: { id: 1, description: "" } };
  }
}

export function profileOf(user) {
  return {
    userData: user.id,
    userState: user.userState,
    mobile: "0" + user.mobile,
    enableExam: user.enableExam,
    enableUpload: user.enableUpload,
    registerByLink: user.registerByLink,
    claimedSpecialAccount: user.claimedSpecialAccount,
    payment: user.payment,
    sejamInsertDate: user.sejamInsertDate
  };
}

/** The body of a successful /users/login response. */
export function sessionOf(user) {
  const { sejam } = db.settings;
  return {
    status: user.sejamReceived,
    jwt: "mock-token-" + user.id,
    userState: user.userState,
    isAuthorizedInSejam: sejam === "registered",
    sejamEnqFailed: sejam === "failed",
    sejamStatus:
      sejam === "registered"
        ? { status: "SEJAMI", error: false }
        : { status: "INIT", error: sejam === "failed" },
    claimedSpecialAccount: user.claimedSpecialAccount
  };
}
