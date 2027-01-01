import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
const OUT = process.argv[2], URL = "http://localhost:4191";
const b = await chromium.launch();
const T = { en: { go: /continue/i }, fa: { go: /ادامه/ } };
async function run(lang, kind, viewport) {
  const c = await b.newContext({ viewport, deviceScaleFactor: 2, isMobile: kind === "phone", hasTouch: kind === "phone", reducedMotion: "reduce" }), p = await c.newPage(); p.setDefaultTimeout(9000);
  await p.addInitScript((l) => localStorage.setItem("nexus-lang", l), lang);
  await p.goto(URL);
  // The demo button and passing notices are not part of the design.
  const css = ".msg.info:not(.docs *){display:none!important}#toast,#foot button:not(.demo *):first-of-type{visibility:hidden!important}*{caret-color:transparent!important}::-webkit-scrollbar{display:none}";
  const shot = async (n, y = 0) => { await p.addStyleTag({ content: css }); await p.evaluate((y) => { document.activeElement?.blur(); scrollTo(0, y); }, y); await p.mouse.move(1, 1); await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${lang}-${kind}-${n}.png` }); };
  // Only the two panels on a transparent ground, at their full outline: long stages end where the window ends.
  const CUT = "html,body{background:none!important}body::before,body::after,.o-dots,.bars,#foot,.gauge,body>*:not(:has(.shell)):not(.shell){display:none!important}.frame{height:" + (kind === "phone" ? "724px" : "calc(100vh - 62px)") + "!important;min-height:0!important}.panel{min-height:0}main{overflow:hidden;min-height:0}#side{min-height:calc(100vh - 101px)!important}#bar{background:none!important}" + (kind === "phone" ? "" : ".brand b{visibility:hidden}") + ".id>div{position:static!important" + (kind === "phone" ? "" : ";height:calc(100vh - 260px)!important") + "}" + (kind === "phone" ? "#side{min-height:0!important}" : "");
  const cut = async (n) => { const h = await p.addStyleTag({ content: CUT }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/cut-${lang}-${kind}-${n}.png`, omitBackground: true }); await h.evaluate((e) => e.remove()); };
  const tools = async () => { await p.evaluate(() => document.querySelector("#foot button").click()); await p.locator(".demo[open]").waitFor(); };
  const jump = async (i) => { await tools(); await p.locator(".jumps button").nth(i).click(); await p.locator(".demo[open]").waitFor({ state: "hidden" }); await p.waitForTimeout(500); };
  const fill = async () => { await tools(); await p.locator(".demo .btn").click(); await p.waitForTimeout(500); };
  await p.locator("#username").waitFor(); await shot("00-sign-in");
  await p.fill("#username", "1111111111"); await p.fill("#password", "Demo1234"); await p.fill("#captcha", "1234"); await p.click("button[form=signin]");
  await p.locator(".twoup").waitFor(); await p.waitForTimeout(700); await shot("00-start");
  for (const [i, n] of [[1, "01-identity"], [2, "02-contact"], [3, "03-work"], [4, "04-finances"], [5, "05-agreements"], [6, "06-exam"], [7, "07-documents"], [8, "08-review"]]) {
    await jump(i); if (i < 5) await fill();
    if (i === 6) for (let q = 1; q < 5; q++) await p.locator(`#q${q} input`).nth(q % 3).check();
    await shot(n); await cut(n);
    if (i === 1) { await p.locator(".date button").first().click(); await p.locator(".cal:not([hidden])").waitFor(); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${lang}-${kind}-01-calendar.png` }); await p.keyboard.press("Escape"); }
  }
  await jump(9); await shot("09-sejam");
  await p.locator("#bar .quiet").click(); await p.locator(".next").waitFor(); await shot("10-done");
  await c.close();
}
const r = await Promise.allSettled([run("en", "desktop", { width: 1440, height: 900 }), run("fa", "desktop", { width: 1440, height: 900 }), run("en", "phone", { width: 390, height: 844 }), run("fa", "phone", { width: 390, height: 844 })]);
for (const x of r) if (x.reason) console.log(x.reason.message.slice(0, 400));
await b.close();
