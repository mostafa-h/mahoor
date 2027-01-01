// Walks through the whole demo in a real browser. Build first: npm run build:mock
// node tests/e2e.mjs [part ...] runs only some parts; SHOTS=<folder> saves pictures.
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), port = process.env.PORT ?? "4173", URL_ = `http://localhost:${port}/`;
const server = spawn(process.execPath, [path.join(root, "scripts/serve.mjs")], { env: { ...process.env, PORT: port } });
await new Promise((ok) => server.stdout.once("data", ok));
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
let failed = 0;
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

async function session(name, { width = 1440, height = 940, lang = "en", motion = "no-preference" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: motion }), page = await context.newPage();
  page.setDefaultTimeout(7000);
  const problems = [];
  page.on("pageerror", (e) => problems.push("page error: " + e.message));
  page.on("console", (m) => m.type() === "error" && problems.push("console: " + m.text()));
  page.on("request", (r) => !r.url().startsWith(URL_) && !r.url().startsWith("data:") && !r.url().startsWith("blob:") && problems.push("outside request: " + r.url()));
  await page.addInitScript((l) => localStorage.setItem("nexus-lang", l), lang);
  await page.goto(URL_);
  const check = (what, ok, more = "") => { if (!ok) failed++; console.log(`${ok ? "  ok " : "FAIL "} ${name}: ${what}${ok ? "" : " " + more}`); };
  const t = {
    page, check, problems, name,
    btn: (n) => page.getByRole("button", { name: n, exact: false }).first(),
    click: (n) => t.btn(n).click(),
    fill: (l, v) => page.getByLabel(l, { exact: false }).first().fill(v),
    pick: async (id, text) => { await page.locator("#" + id).click(); await page.locator("#" + id).fill(text); await page.getByRole("option", { name: text, exact: true }).first().click(); },
    title: (x) => page.locator("h1", { hasText: x }).waitFor(),
    text: (x) => page.getByText(x, { exact: false }).first().waitFor(),
    db: () => page.evaluate(() => { const d = JSON.parse(sessionStorage.getItem("nexus-mock")); return d.users[d.current]; }),
    shot: async (n) => {
      await page.waitForTimeout(800);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const odd = await page.evaluate(() => {
        const out = [], seen = (q) => [...document.querySelectorAll(q)].filter((el) => el.getBoundingClientRect().width), name = (el) => el.className || el.tagName;
        // Asked from the browser itself: inputs and boxes are round, buttons and labels are cut.
        for (const el of seen(".group,.rec,.msg,.sum,.docs details,.upload,.thumb,.banner,.in,.seek,.cal,.combo ul,.pic img,.chips li,.skel>div")) {
          const c = getComputedStyle(el, el.matches(".group,.rec") ? "::before" : null);
          if (c.borderRadius !== "3px" || c.clipPath !== "none") out.push(`${name(el)} radius ${c.borderRadius} ${c.clipPath}`);
        }
        // A curve has five points, so a smooth outline has five times as many as it has corners.
        for (const [q, at, corners] of [[".phase,.btn,.err,.menu", null, 6], [".frame", "::before", 26], [".frame", "::after", 26], [".panel", "::before", 26], ["#side", "::after", innerWidth > 1080 ? 18 : 10]])
          for (const el of seen(q)) { const n = getComputedStyle(el, at).clipPath.split(", ").length; if (n !== corners * 5) out.push(`${q} outline has ${n} points`); }
        for (const el of seen(".box.i>.in")) { const c = getComputedStyle(el); if (parseFloat(document.dir === "rtl" ? c.paddingRight : c.paddingLeft) < 40) out.push(`${el.id} text lies under its icon`); }
        for (const el of seen(".phase,.btn,.err")) {
          const c = getComputedStyle(el), cut = parseFloat(c.getPropertyValue("--c1"));
          if (!(cut > 0 && cut <= 10) || !c.clipPath.startsWith("polygon") || parseFloat(c.getPropertyValue("--c2")) !== cut) out.push(`${name(el)} cut ${cut} ${c.clipPath}`);
        }
        return out;
      });
      if (odd.length) check(`${n}: boxes are round by 3px, cuts are smooth and stay within 10px`, false, odd.join(" | "));
      if (wide > 0) check(`${n} fits the width`, false, `${wide}px too wide`);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}_${n}.png`, fullPage: true });
    },
    login: async (code = "1234") => { await page.locator("#username").fill("1111111111"); await page.locator("#password").fill("Demo1234"); await page.locator("#captcha").fill(code); await page.locator("button[form=signin]").click(); },
    jump: async (n) => { await page.locator("#foot button").first().click(); await page.locator(".jumps button").nth(n).click(); await page.locator("dialog[open]").waitFor({ state: "hidden" }); },
    next: () => page.locator("#bar .btn").click(),
    hold: async (ms = 1400) => { await page.locator("#bar .btn").hover(); await page.mouse.down(); await page.waitForTimeout(ms); await page.mouse.up(); },
    end: async () => { check("no errors in the browser", !problems.length, problems.join(" | ")); await context.close(); },
  };
  return t;
}

const parts = {
  /** The animated controls. */
  async motion() {
    let t = await session("motion"), { page, check } = t;
    const css = (sel, prop) => page.locator(sel).first().evaluate((e, p) => getComputedStyle(e)[p], prop);
    await page.locator("#bar .btn").waitFor();
    const b = await page.locator("#bar .btn").boundingBox();
    await page.mouse.move(b.x + b.width - 6, b.y - 12, { steps: 4 });
    await page.waitForTimeout(500);
    check("buttons lean towards the mouse", parseFloat(await css("#bar .btn", "translate")) > 1, await css("#bar .btn", "translate"));
    await page.mouse.move(40, 40);
    await page.waitForTimeout(600);
    check("and go back", ["none", "0px"].includes(await css("#bar .btn", "translate")), await css("#bar .btn", "translate"));
    await page.evaluate(() => { window.busy = []; new MutationObserver(() => { const p = document.querySelector(".btn.go .prog"); if (p) window.busy.push(p.parentElement.offsetWidth); if (document.querySelector(".skel.ghost")) window.ghost = true; }).observe(document.body, { subtree: true, childList: true, attributes: true }); });
    const width = Math.round(b.width);
    await t.login();
    await t.title("Set up your profile");
    check("a waiting button is a progress bar of the same width", (await page.evaluate(() => window.busy)).some((w) => Math.abs(w - width) <= 2), String(await page.evaluate(() => window.busy)));
    await t.click("I don’t, continue");
    await t.title("Personal identity");
    await page.locator("#firstName").waitFor();
    check("the skeleton fades over the content", await page.evaluate(() => window.ghost === true));
    await page.waitForTimeout(900);
    check("and is removed", (await page.locator(".skel").count()) === 0);
    const pill = (sel) => page.locator(sel).evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y].map(Math.round).join(); });
    const at = (name) => page.getByLabel(name, { exact: true }).evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y].map(Math.round).join(); });
    await page.getByLabel("Female", { exact: true }).check();
    await page.waitForTimeout(600);
    const first = await pill("#gender .dot"), ok = first === (await at("Female"));
    await page.getByLabel("Male", { exact: true }).check();
    await page.waitForTimeout(90);
    const mid = await pill("#gender .dot");
    await page.waitForTimeout(700);
    check("the coloured circle glides to the chosen option", ok && mid !== first && mid !== (await at("Male")) && (await pill("#gender .dot")) === (await at("Male")), [first, mid].join(" "));
    const places = () => page.evaluate(() => ["#top .lg", ".segs", "#top .count", "#top .save", "#top > .txt"].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.width].map((v) => v.toFixed(1)); }).join());
    await page.waitForTimeout(500);
    const saved = await places();
    await page.locator("#firstName").pressSequentially("ن");
    check("the header stays still while saving", (await page.locator("#top .save").getAttribute("data-s")) === "saving" && (await places()) === saved, saved + " / " + (await places()));
    await page.locator("#lastName").focus();
    await page.locator("#fatherName").focus();
    const line = () => page.locator("#lastName-e").evaluate((e) => e.parentElement.getBoundingClientRect().height);
    const early = await line();
    const moving = await page.locator("#lastName-e").evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).f);
    await page.waitForTimeout(500);
    const late = await line();
    check("an error slides out from under its field", early < late && late > 25 && moving < -1, [early, late, moving].join(" "));
    await page.locator("#lastName").fill("آزمایشی");
    await page.waitForTimeout(700);
    check("and slides back when it is fixed", (await line()) === 0);
    await page.mouse.move(430, 600);
    await page.mouse.move(480, 680, { steps: 6 });
    check("the drawing ignores the mouse", (await page.locator(".id .bp").evaluate((e) => e.style.transform)) === "");
    const top = (sel) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!e?.closest(q); }, sel);
    check("the icon shows above its field", await page.locator(".box.i>svg").first().evaluate((e) => getComputedStyle(e).position === "absolute" && getComputedStyle(e).zIndex === "1"));
    await page.getByLabel("Male", { exact: true }).hover();
    check("a radio row darkens under the mouse", (await page.locator("#gender .ch:hover").evaluate((e) => getComputedStyle(e).backgroundColor)) === "rgb(197, 211, 206)");
    const gauge = page.locator(".gauge[data-side=right]");
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(600);
    const rest = [await gauge.locator("b").textContent(), await gauge.getAttribute("data-live")];
    await page.evaluate(() => scrollTo(0, 1e6));
    await page.waitForTimeout(120);
    const end = [await gauge.locator("b").textContent(), await gauge.getAttribute("data-live")];
    check("the right scale follows the scroll and lights up", rest[0] === "0" && rest[1] === null && end[0] === "100" && end[1] === "", JSON.stringify([rest, end]));
    await page.waitForTimeout(600);
    check("and goes dark when the scroll stops", (await gauge.getAttribute("data-live")) === null);
    check("the left scale shows the stage", (await page.locator(".gauge[data-side=left] b").textContent()) === "01");
    const list = page.locator("main [role=combobox]").last();
    await list.click();
    await page.waitForTimeout(300);
    check("an open list leaves the Continue button free", await top("#bar .btn"));
    await page.keyboard.press("Escape");
    const gap = await page.evaluate(() => { const g = document.querySelector(".gauge[data-side=right]"), b = g.querySelector("b"); b.textContent = "100"; return b.getBoundingClientRect().left - g.querySelector("svg").getBoundingClientRect().right; });
    check("100 fits beside the triangle", gap >= 3, gap);
    await page.evaluate(() => dispatchEvent(new Event("resize")));
    const sw = page.getByRole("switch");
    await sw.focus();
    await page.keyboard.press("Space");
    check("the switch works with the keyboard", await sw.isChecked());
    await sw.uncheck();
    await page.evaluate(() => { const e = document.querySelector("#placeOfIssue"); scrollTo(0, e.getBoundingClientRect().bottom + scrollY - innerHeight + 100); });
    await page.waitForTimeout(300);
    await page.locator("#placeOfIssue").focus();
    await page.keyboard.press("ArrowDown");
    await page.getByRole("option").first().waitFor();
    check("a list with no room below opens upwards", await page.locator("#placeOfIssue").evaluate((e) => { const l = e.parentElement.querySelector("ul"); return l.dataset.up === "true" && l.getBoundingClientRect().bottom <= e.getBoundingClientRect().top; }));
    await t.shot("up");
    await page.keyboard.press("Escape");
    await t.jump(8);
    await t.title("Final review");
    await page.waitForTimeout(600);
    check("the stage marker glides to the current stage", await page.evaluate(() => { const y = (s) => Math.round(document.querySelector(s).getBoundingClientRect().y); return Math.abs(y(".steps .pill") - y(".steps [data-s=now]")) <= 1; }));
    for (const [i, title] of ["Personal identity", "Contact & address", "Professional details", "Financial profile", "Agreements", "Online trading exam", "Documents", "Final review"].entries()) { await page.locator(".steps button").nth(i).click(); await t.title(title); }
    check("after one jump every stage opens from the side panel", true);
    await page.locator("#foot button").first().click();
    const names = async (q) => (await page.locator(q).allInnerTexts()).map((x) => x.replace(/\s+/g, " ").replace(" (complete)", "").trim());
    const listed = (await names(".jumps button")).slice(1, 9), real = await names(".steps button");
    check("the demo tools list the stages like the side panel", listed.length === 8 && listed.join() === real.join(), listed + " / " + real);
    await t.click("Close");
    for (const [i, title] of ["Set up your profile", "Personal identity", "Contact & address", "Professional details", "Financial profile", "Agreements", "Online trading exam", "Documents", "Final review"].entries()) {
      await t.jump(i); await t.title(title);
      if (i) check("the demo opens stage " + i, (await page.locator(".count").innerText()).includes("0" + i + " / 08"));
    }
    for (const [i, next] of [[2, "Professional details"], [4, "Agreements"]]) {
      await t.jump(i);
      await page.locator("#foot button").first().click();
      await t.click("Fill in this screen");
      await page.waitForFunction((q) => document.querySelector(q)?.value, i === 2 ? "#mobile" : "#assetsValue");
      await t.next();
      await t.title(next);
    }
    check("a stage opened halfway can be finished", true);
    await t.jump(8);
    await t.title("Final review");
    await t.click("Search your answers");
    await page.keyboard.type("postal");
    check("search keeps only matching answers", (await page.locator(".row8 dt").allInnerTexts()).every((x) => /postal/i.test(x)) && (await page.locator(".row8 dt").count()) === 2, String(await page.locator(".row8 dt").allInnerTexts()));
    await t.shot("search");
    await page.keyboard.press("Control+A");
    await page.keyboard.type("zzzz");
    await t.text("No answer matches that.");
    await page.keyboard.press("Escape");
    check("Escape closes the search", (await page.locator(".row8").count()) === 8 && (await page.locator(".seek button").evaluate((e) => e === document.activeElement)));
    await page.locator("#agree").check();
    await page.locator("#bar .btn").hover();
    await page.mouse.down();
    await page.waitForTimeout(600);
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + "/motion_holding.png" });
    await page.mouse.up();
    await t.end();

    t = await session("motion-calm", { motion: "reduce" }); page = t.page; check = t.check;
    await t.login();
    await t.title("Set up your profile");
    await t.jump(8);
    await t.title("Final review");
    await page.locator("#agree").check();
    await page.locator("#bar .btn").focus();
    await page.keyboard.down("Enter");
    await page.waitForTimeout(300);
    await page.keyboard.up("Enter");
    await page.waitForTimeout(1100);
    check("a short key press does not submit", (await t.db()).userState !== "WaitingForConfirmation");
    await page.keyboard.down("Space");
    await page.waitForTimeout(1300);
    await page.keyboard.up("Space");
    await t.title("Register with Sejam");
    check("holding a key submits", true);
    await t.click("Not now");
    await t.click("I liked this");
    check("the heart fills", (await page.locator(".like button").getAttribute("aria-pressed")) === "true");
    check("nothing moves with reduced motion", await page.evaluate(() => document.getAnimations().length === 0));
    await t.shot("heart");
    await t.end();
  },

  /** Types every answer by hand and checks what the server received. */
  async journey() {
    const t = await session("journey"), { page, check } = t;
    await t.shot("login");
    await t.next();
    await t.text("Check 3 answers");
    await t.login("0000");
    await t.text("کد امنیتی اشتباه است");
    check("a wrong security code is explained", true);
    await t.login();
    await t.title("Set up your profile");
    await t.shot("start");
    await t.click("I don’t, continue");

    await t.title("Personal identity");
    await t.next();
    await t.text("Enter “First name”.");
    check("empty stage lists its problems", (await page.locator(".msg.stop li").count()) >= 10);
    await t.shot("identity_errors");
    await page.locator("#firstName").fill("Sara");
    await page.locator("#lastName").click();
    await t.text("Use Persian letters only.");
    await page.locator("#firstName").fill("نمونه");
    await page.locator("#lastName").fill("آزمایشی");
    await page.locator("#fatherName").fill("فرضی");
    await page.getByLabel("Female").check();
    await page.locator("#birthDate").fill("1991/02/30");
    await page.locator("#shNumber").fill("۱۲۳۴");
    await t.text("Enter the date as year/month/day.");
    await page.locator("#birthDate").fill("1991/05/15");
    await t.pick("placeOfBirth", "شیراز");
    await t.pick("placeOfIssue", "تهران");
    await page.locator("#seriShChar").selectOption("الف");
    await page.locator("#serial").fill("123456");
    await page.getByLabel("Bachelor’s degree").check();
    await page.getByLabel("Someone else is registering").check();
    check("representative questions appear only when needed", await page.locator("#agentId").isVisible());
    await t.next();
    await t.text("Enter “Representative’s first name”.");
    await page.getByLabel("Someone else is registering").uncheck();
    await page.waitForTimeout(500);
    await page.reload();
    await t.title("Personal identity");
    check("answers survive a reload", (await page.locator("#firstName").inputValue()) === "نمونه");
    await t.shot("identity");
    await t.next();

    await t.title("Contact & address");
    await page.locator("#mobile").fill("09120000000".slice(0, 10));
    await page.locator("#email").fill("demo@example.com");
    await t.text("Leave out the first zero.");
    await page.locator("#mobile").fill("9120000000");
    await page.locator("#cityPrefix").fill("021");
    await page.locator("#tel").fill("11111111");
    check("province waits for a country", await page.locator("#province").isDisabled());
    await t.pick("country", "ایران");
    await t.pick("province", "تهران");
    await t.pick("city", "ری");
    await t.pick("section", "مرکزی");
    await page.locator("#remnantAddress").fill("خیابان نمونه، شماره 2");
    await page.locator("#alley").fill("اول");
    await page.locator("#plaque").fill("10");
    await page.locator("#postalCode").fill("1111111111");
    await t.shot("contact");
    await t.next();

    await t.title("Professional details");
    let u = await t.db();
    check("identity and contact reached the server", u.userState === "UserInfo" && u.basic.privatePerson.shNumber === "1234" && u.basic.privatePerson.birthDate === "1991-05-15T12:00:00+03:30" && u.basic.privatePerson.placeOfBirth.name === "شیراز" && u.basic.addresses[0].city.name === "ری" && !u.basic.agentDto, JSON.stringify(u.basic));
    await t.pick("job", "سایر");
    await page.locator("#jobDescription").fill("نویسنده");
    await page.locator("#companyPostalCode").fill("2222222222");
    await page.locator("#companyAddress").fill("تهران، خیابان نمونه");
    await page.locator("#companyEmail").fill("office@example.com");
    await page.locator("#companyCityPrefix").fill("021");
    await page.locator("#companyPhone").fill("22222222");
    await t.shot("work");
    await t.next();

    await t.title("Financial profile");
    await page.getByLabel("Medium").check();
    await page.getByLabel("250 to 1,000").check();
    await page.locator("#assetsValue").fill("5000000000");
    await t.text("5,000,000,000 rials");
    await t.pick("financialBrokers", "کارگزاری نمونه یک");
    await page.keyboard.press("Escape");
    await t.pick("accounts-0-bank", "بانک ملی");
    await t.pick("accounts-0-branchCity", "اصفهان");
    await page.locator("#accounts-0-branchName").fill("مرکزی");
    await page.locator("#accounts-0-branchCode").fill("100");
    await page.getByLabel("Current", { exact: true }).check();
    await page.locator("#accounts-0-accountNumber").fill("11..22");
    await page.locator("#accounts-0-sheba").fill("1".repeat(23));
    await t.next();
    await t.text("This must be exactly 24 digits.");
    await t.shot("finances_errors");
    await page.locator("#accounts-0-accountNumber").fill("11.22.33");
    await page.locator("#accounts-0-sheba").fill("1".repeat(24));
    await t.next();

    await t.title("Agreements");
    u = await t.db();
    check("work and bank account reached the server", u.financial.jobInfo.job.title === "سایر" && u.financial.financialInfo.assetsValue === "5000000000" && u.financial.financialInfo.financialBrokers.length === 1 && u.financial.accounts[0].sheba === "IR" + "1".repeat(24) && u.financial.accounts[0].bankName === "بانک ملی", JSON.stringify(u.financial));
    await t.next();
    await t.text("Check 6 answers");
    for (const d of await page.locator(".docs details").all()) {
      await d.locator("summary").click();
      await d.locator("input").check();
      await d.locator("summary").click();
    }
    await page.locator(".docs summary").first().click();
    check("the agreement text is there", (await page.locator(".legal").first().innerText()).includes("موضوع قرارداد"));
    await t.shot("agreements");
    await t.click("Text me a code");
    await page.locator("#otp").fill("0000");
    await t.next();
    await t.text("کد تاییدیه اشتباه است");
    await page.locator("#otp").fill("12345");
    await t.next();

    await t.title("Online trading exam");
    await t.next();
    await t.text("Check 15 answers");
    for (let i = 1; i <= 15; i++) await page.locator(`#q${i} input`).nth(i % 4).check();
    await t.shot("exam");
    await t.next();

    await t.title("Documents");
    await t.next();
    await t.text("Upload your birth certificate.");
    await page.locator("#doc-1").setInputFiles({ name: "a.pdf", mimeType: "application/pdf", buffer: PNG });
    await t.text("Choose a jpg or png file.");
    await page.locator("#doc-1").setInputFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.alloc(1024 * 1024 + 1) });
    await t.text("larger than 1 MB");
    for (const id of [1, 2, 3]) { await page.locator("#doc-" + id).setInputFiles({ name: "a.png", mimeType: "image/png", buffer: PNG }); await page.locator(".upload img").nth(id - 1).waitFor(); }
    await page.locator(".upload").nth(2).getByRole("button", { name: "Remove" }).click();
    await t.pick("brokerBranch", "شعبه شیراز");
    await page.getByLabel("Instagram").check();
    await t.shot("documents");
    await t.next();

    await t.title("Final review");
    u = await t.db();
    check("exam, documents and branch reached the server", u.answers.length === 15 && u.answers[0].qNumber === "1" && u.answers[0].answer === "2" && Object.keys(u.docs).join() === "1,2" && u.branch.brokerBranch.name === "شعبه شیراز" && u.branch.informedBy.id === "7", JSON.stringify([u.answers, u.branch]));
    await t.click("Show all answers");
    await t.shot("review");
    await page.locator(".row8").nth(1).getByRole("button", { name: "Edit" }).click();
    await t.title("Contact & address");
    await page.locator("#plaque").fill("77");
    await t.next();
    await t.title("Final review");
    check("editing one stage returns to the review", (await t.db()).basic.addresses[0].plaque === "77");
    await page.locator(".row8").nth(3).getByRole("button", { name: "Edit" }).click();
    await t.title("Financial profile");
    await page.locator("#accounts-0-branchName").fill("آزادی");
    await t.next();
    await t.title("Final review");
    check("changing the bank account keeps the rest", (await t.db()).financial.accounts[0].branchName === "آزادی" && (await t.db()).basic.addresses[0].plaque === "77");
    await t.next();
    await t.text("Confirm that your information is correct.");
    await page.locator("#agree").check();
    await t.hold(300);
    await page.waitForTimeout(1200);
    check("a short press does not submit", (await t.db()).userState !== "WaitingForConfirmation");
    await t.hold();

    await t.title("Register with Sejam");
    await t.shot("sejam");
    await t.click("Text me a code");
    await page.locator("#otp").fill("12345");
    await t.click("Continue to payment");
    await t.click("Pretend to pay");
    await t.click("Text me a code");
    await page.locator("#otp").fill("12345");
    await page.locator("button[form=sejam-otp]").click();
    await t.text("Your details were registered with Sejam.");
    await t.click("Finish");
    await t.title("Your registration is in");
    await t.shot("done");
    check("nothing personal is left in permanent storage", (await page.evaluate(() => Object.keys(localStorage).join())) === "nexus-lang");
    await t.click("Sign out");
    await t.title("Welcome back");
    check("signing out clears the session and drafts", await page.evaluate(() => !sessionStorage.getItem("nexus-session") && !sessionStorage.getItem("nexus-draft")));
    await t.end();
  },

  /** Less common paths. */
  async cases() {
    const t = await session("cases"), { page, check } = t;
    const signUp = async () => {
      await t.click("Create an account");
      await page.locator("#who").fill("9120000001");
      await page.locator("#captcha").fill("1234");
      await t.next();
      await t.text("Step 2 of 2");
      await page.locator("#otp").fill("11111");
      await page.locator("#id").fill("2222222222");
      await page.locator("#password").fill("weak");
      await page.locator("#again").fill("other");
      await page.locator("#captcha").fill("1234");
      await t.next();
      await t.text("Use at least 8 characters.");
      await t.text("The two passwords don’t match.");
      await t.shot("signup");
      await page.locator("#password").fill("Demo1234");
      await page.locator("#again").fill("Demo1234");
      await t.next();
      await t.title("Welcome back");
      check("an account can be created", true);
    };
    await signUp();
    await t.click("I forgot my password");
    await page.locator("#who").fill("1111111111");
    await page.locator("#captcha").fill("1234");
    await t.next();
    await page.locator("#otp").fill("11111");
    await page.locator("#password").fill("Demo12345");
    await page.locator("#again").fill("Demo12345");
    await t.next();
    await t.title("Welcome back");
    check("a password can be changed", true);

    // Details from Sejam arrive filled in and locked.
    await page.locator("#foot button").first().click();
    await t.shot("tools");
    await page.locator("dialog select").selectOption("registered");
    await t.click("Close");
    await t.login();
    await t.title("Set up your profile");
    await t.click("Text me a code");
    await page.locator("#otp").fill("12345");
    await t.click("Get my details");
    await t.text("Your details have arrived from Sejam.");
    await t.click("I don’t, continue");
    await t.title("Personal identity");
    check("Sejam fields are locked, the others are not", (await page.locator("#firstName").isDisabled()) && !(await page.locator("#stockCode").isDisabled()));
    await t.shot("locked");
    await t.next();
    await t.title("Contact & address");
    check("email stays open", !(await page.locator("#email").isDisabled()) && (await page.locator("#mobile").isDisabled()));
    await t.next();
    await t.title("Professional details");
    await t.next();
    await t.title("Financial profile");
    await t.next();
    await t.title("Agreements");
    check("a Sejam customer can go straight through", true);

    // Session ends in the middle, answers stay.
    await page.locator(".docs summary").first().click();
    await page.locator("#accept-usage").check();
    await page.locator("#foot button").first().click();
    await t.click("End the session");
    await t.click("Text me a code");
    await t.title("Welcome back");
    await t.text("Your session has ended.");
    await t.login();
    await t.title("Agreements");
    check("an expired session continues where it stopped", await page.locator(".docs .ok").count() === 1);

    // Exam failed, then reopened by staff.
    await t.jump(6);
    await t.title("Online trading exam");
    await page.locator("#foot button").first().click();
    await page.getByLabel("Fail the exam").check();
    await t.click("Close");
    for (let i = 1; i <= 15; i++) await page.locator(`#q${i} input`).first().check();
    await t.next();
    await t.text("You didn’t pass this time");
    check("a failed exam can be tried again", (await page.locator("#q1 input:checked").count()) === 1 && !(await page.locator("#q1 input").first().isDisabled()));
    await page.locator("#foot button").first().click();
    await page.getByLabel("Fail the exam").uncheck();
    await t.click("Close");
    await t.jump(10);
    await t.title("Online trading exam");
    await t.next();
    await t.title("Your registration is in");
    check("a reopened exam returns to the end", true);
    await t.jump(11);
    await t.title("Documents");
    await t.text("Our staff asked you");
    await t.click("Submit documents");
    await t.title("Your registration is in");
    check("a reopened upload returns to the end", true);
    check("submitted stages are closed", await page.locator(".steps button").first().isDisabled());
    await t.end();
  },

  /** The special deposit account, and moving around with the keyboard. */
  async special() {
    const t = await session("special"), { page, check } = t;
    await t.login();
    await t.title("Set up your profile");
    await t.click("I have one");
    const link = page.getByRole("link", { name: "Go to the bank" });
    check("the bank sign-in opens in a new tab", (await link.getAttribute("href")).startsWith("https://ib.bpi.ir/") && (await link.getAttribute("target")) === "_blank");
    await page.reload();
    await t.title("Personal identity");
    await t.jump(3);
    await t.title("Professional details");
    await page.locator("#foot button").first().click();
    await t.click("Fill in this screen");
    await page.waitForFunction(() => document.querySelector("#companyEmail")?.value);
    await t.next();
    await t.title("Financial profile");
    await page.getByLabel("Medium").check();
    await page.getByLabel("Under 250").check();
    await t.next();
    await t.text("Add a bank account.");
    await page.locator("#deposit").fill("123.456");
    await t.click("Check account");
    await page.locator(".msg.good").getByText("123.456").waitFor();
    check("answers stay after the account check", await page.getByLabel("Medium").isChecked());
    await t.next();
    await t.title("Agreements");
    await t.jump(7);
    await t.title("Documents");
    await t.text("You don’t need to visit a branch");
    for (const id of [1, 2]) { await page.locator("#doc-" + id).setInputFiles({ name: "a.png", mimeType: "image/png", buffer: PNG }); await page.locator(".upload img").nth(id - 1).waitFor(); }
    await page.getByLabel("Instagram").check();
    await t.next();
    await t.title("Final review");
    check("the special branch is sent", (await t.db()).branch.brokerBranch.id === 96142296);

    await page.locator(".row8").first().getByRole("button", { name: "Edit" }).click();
    await t.title("Personal identity");
    await page.locator("#birthDate").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.locator(".cal").waitFor();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    check("the calendar works with the keyboard", (await page.locator("#birthDate").inputValue()) === "1990/05/16", await page.locator("#birthDate").inputValue());
    await page.locator("#placeOfBirth").focus();
    await page.keyboard.press("ArrowDown");
    await page.getByRole("option").first().waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    check("lists work with the keyboard", (await page.locator("#placeOfBirth").inputValue()) === "ری", await page.locator("#placeOfBirth").inputValue());
    await t.end();
  },
};
/** Every screen in Persian on a computer and in both languages on phones: nothing too wide, no errors. */
const tour = (name, options) => async () => {
  const t = await session(name, options), { page } = t;
  await t.shot("login");
  await t.login();
  await page.locator(".twoup").waitFor();
  await t.shot("start");
  await page.locator(".twoup .btn").last().click();
  await page.locator("#firstName").waitFor();
  await t.shot("identity");
  await page.locator(".date button").first().click();
  await t.shot("calendar");
  await page.keyboard.press("Escape");
  await page.locator("#foot button").first().click();
  await page.locator("dialog .btn").click();
  await page.waitForFunction(() => document.querySelector("#firstName")?.value);
  await t.next();
  await page.locator("#mobile").waitFor();
  await t.shot("contact");
  const seen = [["work", 3, "#job"], ["agreements", 5, ".docs"], ["exam", 6, "#q1"], ["documents", 7, ".uploads"], ["review", 8, ".sum"], ["sejam", 9, "#bar .quiet"]];
  for (const [n, i, wait] of seen) {
    await t.jump(i);
    await page.locator(wait).waitFor();
    if (n === "work") {
      await page.locator("#foot button").first().click();
      await page.locator("dialog .btn").click();
      await page.waitForFunction(() => document.querySelector("#companyEmail")?.value);
      await t.shot(n);
      await t.next();
      await page.locator("#assetsValue").waitFor();
      await t.shot("finances");
      continue;
    }
    if (n === "agreements") await page.locator("summary").nth(4).click();
    if (n === "review") await page.locator(".sum header .txt").click();
    await t.shot(n);
  }
  await page.locator("#bar .quiet").click();
  await page.locator(".next").waitFor();
  await t.shot("done");
  t.check("every screen opened and fits", true);
  await t.end();
};
parts.persian = tour("persian", { lang: "fa" });
parts.phone = tour("phone", { lang: "fa", width: 390, height: 844 });
parts.small = tour("small", { width: 360, height: 700 });
parts.tablet = tour("tablet", { width: 820, height: 1100 });

const wanted = process.argv.slice(2);
await Promise.all(Object.entries(parts).filter(([n]) => !wanted.length || wanted.includes(n)).map(([n, run]) => run().catch(async (e) => { failed++; if (process.env.SHOTS) for (const c of browser.contexts()) for (const p of c.pages()) await p.screenshot({ path: `${process.env.SHOTS}/fail_${n}.png` }).catch(() => 0); console.log(`FAIL  ${n}: ${e.message.split("\n").slice(0, 4).join(" ")}\n${e.stack.split("\n").find((l) => l.includes("e2e.mjs"))}`); })));
await browser.close();
server.kill();
console.log(failed ? `\n${failed} failed` : "\nAll passed");
process.exit(failed ? 1 : 0);
