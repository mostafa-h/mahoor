import { afterEach, describe, expect, it, vi } from "vitest";
import { basicBody, changedAccounts, contactFrom, dayFrom, dayTo, financesFrom, financialBody, identityFrom, workFrom } from "@/lib/convert";
import { daysIn, fromParts, partsOf, readDay, showDay } from "@/lib/dates";
import { sampleBasic, sampleFinancial } from "@/lib/mock/server";
import { checkContact, checkFinances, checkIdentity, checkWork } from "@/lib/rules";
import { placeFor, stageStatus } from "@/lib/stages";
import type { Profile, Session, UserState } from "@/lib/types";

describe("dates", () => {
  it("converts every day of 40 years to the Jalali calendar and back", () => {
    for (let t = Date.UTC(1985, 0, 1); t < Date.UTC(2025, 0, 1); t += 86_400_000) {
      const day = new Date(t).toISOString().slice(0, 10);
      expect(fromParts(partsOf(day, "fa"), "fa")).toBe(day);
    }
  });
  it("knows leap years and impossible days", () => {
    expect(daysIn(1403, 12, "fa")).toBe(30);
    expect(daysIn(1402, 12, "fa")).toBe(29);
    expect(readDay("1402/12/30", "fa")).toBeNull();
    expect(readDay("1991/02/30", "en")).toBeNull();
  });
  it("reads Persian digits", () => {
    expect(readDay("۱۳۷۰/۰۲/۲۵", "fa")).toBe("1991-05-15");
    expect(showDay("1991-05-15", "fa")).toBe("۱۳۷۰/۰۲/۲۵");
  });
  it("keeps the same day on the way to the server and back", () => {
    for (const d of ["1991-05-15", "1978-03-21", "2020-07-01"]) expect(dayFrom(new Date(dayTo(d)).toISOString())).toBe(d);
    expect(dayFrom("1991-05-14T20:30:00.000Z")).toBe("1991-05-15"); // midnight in Tehran
  });
});

describe("rules", () => {
  const identity = identityFrom(sampleBasic()), contact = contactFrom(sampleBasic()), work = workFrom(sampleFinancial()), finances = financesFrom(sampleFinancial());
  it("accepts the sample customer", () => {
    expect(checkIdentity(identity)).toEqual({});
    expect(checkContact(contact)).toEqual({});
    expect(checkWork(work)).toEqual({});
    expect(checkFinances(finances)).toEqual({});
  });
  it("follows the server's formats", () => {
    expect(checkContact({ ...contact, cityPrefix: "000" }).cityPrefix).toBe("areaCode");
    expect(checkContact({ ...contact, cityPrefix: "211" }).cityPrefix).toBe("areaCode");
    expect(checkContact({ ...contact, cityPrefix: "21" }).cityPrefix).toBeUndefined();
    expect(checkContact({ ...contact, remnantAddress: "خیابان..نمونه" }).remnantAddress).toBe("repeated");
    expect(checkContact({ ...contact, email: "a@b" }).email).toBe("email");
    expect(checkIdentity({ ...identity, stockCode: "12" }).stockCode).toBe("exact:5");
    expect(checkIdentity({ ...identity, stockCode: "", stockCodeChar: "" })).toEqual({});
    expect(checkIdentity({ ...identity, birthDate: "2999-01-01" }).birthDate).toBe("future");
    expect(checkWork({ ...work, companyFax: "" })).toEqual({});
    expect(checkWork({ ...work, job: { id: 6, title: "سایر" }, jobDescription: "" }).jobDescription).toBe("required");
  });
  it("asks for a representative's details only when there is one", () => {
    const person = { ...identity, hasAgent: true, agentType: "Legal", agentFirstName: "نمونه", agentLastName: "فرضی", agentId: "1234567890", documentType: "Other", description: "نمونه", expirationDate: "2030-01-01" };
    expect(checkIdentity(person)).toEqual({ agentId: "exact:11" });
    expect(checkIdentity({ ...person, agentType: "Real" })).toEqual({});
  });
  it("does not check what Sejam filled in", () => {
    expect(checkIdentity({ ...identity, firstName: "John" }, (f) => f === "firstName")).toEqual({});
    expect(checkFinances({ ...finances, accounts: [] }, (f) => f === "accounts")).toEqual({});
  });
});

describe("request bodies", () => {
  it("sends ids for the birth places and whole items for the address", () => {
    const b = basicBody(identityFrom(sampleBasic()), contactFrom(sampleBasic())) as { privatePerson: object; addresses: object[] };
    expect(b.privatePerson).toMatchObject({ placeOfBirth: 301, placeOfIssue: 101 });
    expect(b.addresses[0]).toMatchObject({ city: { id: 101, name: "تهران" } });
    expect(b).not.toHaveProperty("agentDto");
  });
  it("sends the IBAN without IR and finds changed accounts", () => {
    const f = financesFrom(sampleFinancial());
    expect(financialBody(workFrom(sampleFinancial()), f)).toMatchObject({ accounts: [{ sheba: "000000000000000000000001", bank: 1, branchCity: 101 }] });
    expect(changedAccounts(f.accounts, f.accounts)).toEqual([]);
    expect(changedAccounts([{ ...f.accounts[0], branchName: "دیگر" }], f.accounts)).toMatchObject([{ _id: "acc-1", branchName: "دیگر" }]);
  });
});

describe("stages", () => {
  const p = (userState: UserState, more: Partial<Profile> = {}): Profile => ({ userData: "1", mobile: "", userState, ...more }), s: Session = { jwt: "x" };
  it("opens the place the server expects", () => {
    expect(placeFor(p("ProfileCreated"), s)).toBe("start");
    expect(placeFor(p("ProfileCreated"), { ...s, claimedSpecialAccount: false })).toBe("identity");
    expect(placeFor(p("DocumentUploaded"), s)).toBe("documents");
    expect(placeFor(p("WaitingForConfirmation"), s)).toBe("sejam");
    expect(placeFor(p("WaitingForConfirmation"), { ...s, isAuthorizedInSejam: true })).toBe("done");
    expect(placeFor(p("WaitingForConfirmation", { enableExam: true }), s)).toBe("exam");
  });
  it("keeps later stages closed", () => {
    expect(stageStatus("contact", p("ProfileCreated"), { ...s, claimedSpecialAccount: false }, {})).toBe("locked");
    expect(stageStatus("contact", p("ProfileCreated"), { ...s, claimedSpecialAccount: false }, { identity: true })).toBe("open");
    expect(stageStatus("exam", p("FinancialInfo"), s, {})).toBe("locked");
    expect(stageStatus("work", p("FinancialInfo"), s, {})).toBe("done");
  });
});

describe("talking to a real server", () => {
  afterEach(() => vi.unstubAllGlobals());
  const reply = (status: number, body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status }));
  it("sends the token the way the server expects", async () => {
    const { api, setToken } = await import("@/lib/api");
    const f = reply(200, { status: 200, message: "ok" });
    vi.stubGlobal("fetch", f);
    setToken("abc");
    await api("POST", "/users/x", { a: 1 });
    expect(f).toHaveBeenCalledWith("/users/x", { method: "POST", body: '{"a":1}', headers: { "Content-Type": "application/json", authorization: "bearer abc" } });
    const form = new FormData();
    await api("POST", "/users/y", form);
    expect((f.mock.calls as unknown as [string, RequestInit][])[1][1]).toMatchObject({ body: form, headers: { authorization: "bearer abc" } });
    expect((f.mock.calls as unknown as [string, RequestInit][])[1][1].headers).not.toHaveProperty("Content-Type");
    setToken(null);
  });
  it("finds failures hidden in a successful answer, lists of problems, and lost connections", async () => {
    const { api, setToken, setExpiredHandler } = await import("@/lib/api");
    vi.stubGlobal("fetch", reply(200, { status: 406, error: "رد شد" }));
    await expect(api("GET", "/x")).rejects.toMatchObject({ status: 406, message: "رد شد" });
    vi.stubGlobal("fetch", reply(400, { status: 400, error: "Bad Request", message: ["accounts.0. شبا اشتباه است"] }));
    await expect(api("GET", "/x")).rejects.toMatchObject({ message: "شبا اشتباه است" });
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
    await expect(api("GET", "/x")).rejects.toMatchObject({ status: 0 });
    const ended = vi.fn();
    setExpiredHandler(ended);
    vi.stubGlobal("fetch", reply(401, {}));
    await expect(api("GET", "/x")).rejects.toMatchObject({ handled: false });
    expect(ended).not.toHaveBeenCalled();
    setToken("abc");
    await expect(api("GET", "/x")).rejects.toMatchObject({ handled: true });
    expect(ended).toHaveBeenCalledOnce();
    setToken(null);
  });
});

it("shapes.css is what scripts/shapes.mjs makes", async () => {
  const { css, saved } = await import("../scripts/shapes.mjs");
  expect(saved()).toBe(css);
  expect(css).not.toMatch(/NaN|undefined/);
});
