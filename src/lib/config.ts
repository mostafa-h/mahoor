/** Set by scripts/run.mjs. Next.js copies these into the build, so never put a secret here. */
export const MOCK = process.env.NEXT_PUBLIC_MOCK === "true";
/** Empty means "same address as the page", which is how the current web app works. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
export const PROD = process.env.NEXT_PUBLIC_ENV === "prod";

export const BROKER = {
  branches: "http://www.pasargadbroker.com/#/BranchPasargadAction",
  identityCheck: "https://mahoor.epasargad.com/login",
  bankLogin: PROD ? "https://ib.bpi.ir/Login.aspx?OnlineTrading2=1" : "https://ib.bpi.ir/Login.aspx?OnlineTrading1=1",
  payment: PROD ? "https://payment.csdiran.ir/payments" : "https://paymenttest.csdiran.ir/payments",
};

export const isTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
