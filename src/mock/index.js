/**
 * Mock mode: runs the whole app without a backend.
 * Loaded from src/index.js only when REACT_APP_MOCK=true. See docs/MOCK_MODE.md.
 */
import ReactDOM from "react-dom";
import { actions } from "../app/store/ducks/auth.duck";
import installXhr from "./xhr";
import installExternal from "./external";
import installPanel, { toast } from "./panel";
import { expireSession } from "./handlers";
import { completeUpTo, currentUser, profileOf, reset, save, sessionOf, setSettings, settings } from "./db";

const AFTER_LOAD = "mahoor-mock-after-load";
const ERROR_PATH = "/379f019bf089"; // the app shows its error page only on this path

/** Server state each screen needs. */
const STEPS = {
  intro: "ProfileCreated",
  basic: "ProfileCreated",
  financial: "UserInfo",
  contracts: "FinancialInfo",
  exam: "ContractSigned",
  documents: "Exam",
  confirm: "AuthorisationBranches",
  sejam: "WaitingForConfirmation",
  end: "WaitingForConfirmation",
  retryExam: "WaitingForConfirmation",
  reupload: "WaitingForConfirmation"
};

export default function installMock({ store, persistor }) {
  installXhr();

  // The app picks its screen on startup, so every jump saves the session and reloads.
  const reload = path =>
    persistor.flush().then(() => {
      if (path) window.location.assign(path);
      else window.location.reload();
    });

  // Signing in clears the profile for a moment, which some screens cannot render.
  const closeApp = () => ReactDOM.unmountComponentAtNode(document.getElementById("root"));

  const refreshSession = () => {
    closeApp();
    const user = currentUser();
    store.dispatch(actions.login(sessionOf(user)));
    store.dispatch(actions.updateUserProfile(profileOf(user)));
    return reload("/");
  };

  const signOut = (path, clickAfterLoad) => {
    if (clickAfterLoad) window.sessionStorage.setItem(AFTER_LOAD, clickAfterLoad);
    closeApp();
    store.dispatch(actions.logout());
    return reload(path);
  };

  const goTo = screen => {
    if (screen === "login") return signOut("/");
    if (screen === "registration") return signOut("/", ".reg-mess button, .switchForm-btn");
    if (screen === "forgot") return signOut("/", ".dtx-login__link-forgot");
    if (screen === "error") return signOut(ERROR_PATH);
    if (screen === "expire") {
      if (!store.getState().auth.user) return toast("Sign in first, or jump to a step.");
      expireSession();
      return toast("Session expired. The next action signs you out.");
    }

    // These two screens depend on whether the customer is already in Sejam.
    if (screen === "sejam" && settings().sejam === "registered") setSettings({ sejam: "none" });
    if (screen === "end") setSettings({ sejam: "registered" });

    const user = currentUser();
    const intro = screen === "intro";
    completeUpTo(user, STEPS[screen]);
    user.enableExam = screen === "retryExam";
    user.enableUpload = screen === "reupload";
    user.claimedSpecialAccount = intro ? undefined : Boolean(user.claimedSpecialAccount);
    user.sejamReceived = !intro && settings().sejam === "registered";
    if (intro) user.registerByLink = false;
    if (screen === "sejam") {
      user.payment = 0;
      user.sejamInsertDate = null;
    }
    save();
    return refreshSession();
  };

  /** Restart the customer's current step under the new settings. */
  const applySettings = () => {
    const user = currentUser();
    user.basic = null;
    user.financial = null;
    completeUpTo(user, user.userState);
    user.sejamReceived = user.claimedSpecialAccount !== undefined && settings().sejam === "registered";
    save();
    return store.getState().auth.user ? refreshSession() : reload();
  };

  const resetAll = () => {
    reset();
    return signOut("/");
  };

  installExternal({ refreshSession, toast });
  installPanel({ goTo, applySettings, resetAll });

  const selector = window.sessionStorage.getItem(AFTER_LOAD);
  if (selector) {
    window.sessionStorage.removeItem(AFTER_LOAD);
    const started = Date.now();
    const timer = setInterval(() => {
      const target = document.querySelector(selector);
      if (target) target.click();
      if (target || Date.now() - started > 10000) clearInterval(timer);
    }, 100);
  }

  console.info("[mock] Mock mode is on. No request reaches a real server.");
}
