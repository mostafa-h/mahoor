// One entry for every way to run the app: node scripts/run.mjs <dev|build|desktop|desktop-build> [--mock] [-- extra arguments]
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
for (const name of [".env.local", ".env"]) if (existsSync(path.join(root, name))) process.loadEnvFile(path.join(root, name));

const [task, ...rest] = process.argv.slice(2);
const mock = rest.includes("--mock"), extra = rest.filter((x) => x !== "--mock" && x !== "--");
const server = (process.env.API_URL ?? "").replace(/\/+$/, ""), desktop = task.startsWith("desktop");
const stop = (m) => { console.error("\n" + m + "\n"); process.exit(1); };

if (!mock && desktop) {
  if (!server) stop("Set API_URL to the server address first, for example in a .env file (see .env.example).\nTo try the app without a server, use the mock version of this command.");
  if (!/^https:\/\//.test(server) && !/^http:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(server)) stop("API_URL must start with https:// because customers’ identity documents are sent to it.");
}
if (!mock && task === "dev" && !server) stop("Set API_URL to the server address first (see .env.example), or run: npm run dev");

const env = {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_MOCK: String(mock),
  NEXT_PUBLIC_ENV: process.env.APP_ENV === "prod" ? "prod" : "test",
  // The web version talks to its own address. The desktop app needs the full one.
  NEXT_PUBLIC_API_URL: mock || !desktop ? "" : server,
  ...(task === "dev" && !mock ? { DEV_PROXY: server } : {}),
};

const pkg = (p) => path.join(root, "node_modules", p);
const next = (...a) => [pkg("next/dist/bin/next"), ...a];
/** Lets the desktop app reach exactly one server and nothing else. */
const access = JSON.stringify({
  app: { security: { capabilities: ["main", ...(mock ? [] : [{ identifier: "server", windows: ["main"], permissions: [{ identifier: "http:default", allow: [{ url: server + "/*" }] }] }])] } },
  ...(mock ? { productName: "Nexus ID Demo", identifier: "id.nexus.registration.demo" } : {}),
});
const flags = mock ? " --mock" : "";
const tauri = (cmd, hook, script) => [pkg("@tauri-apps/cli/tauri.js"), cmd, "--config", access, "--config", JSON.stringify({ build: { [hook]: `node scripts/run.mjs ${script}${flags}` } }), ...extra];

const args = {
  dev: () => next("dev", ...extra),
  build: () => next("build", ...extra),
  desktop: () => tauri("dev", "beforeDevCommand", "desktop-dev-web"),
  "desktop-dev-web": () => next("dev"),
  "desktop-build": () => tauri("build", "beforeBuildCommand", "desktop-web"),
  "desktop-web": () => next("build"),
}[task];
if (!args) stop("Unknown task: " + task);
spawn(process.execPath, args(), { cwd: root, stdio: "inherit", env }).on("exit", (code) => process.exit(code ?? 1));
