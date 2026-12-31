/**
 * Runs or builds the app in mock mode, on Windows, macOS and Linux.
 *
 *   node scripts/mock.js start [broker]
 *   node scripts/mock.js build [broker]
 */
const { spawnSync } = require("child_process");

const BROKERS = ["pasargad", "sepehr", "dana", "hafez", "day", "bahman"];
const [command = "start", broker = "pasargad"] = process.argv.slice(2);

if (!["start", "build"].includes(command) || !BROKERS.includes(broker)) {
  console.error(`Usage: node scripts/mock.js start|build [${BROKERS.join("|")}]`);
  process.exit(1);
}

const env = {
  PORT: "3007",
  GENERATE_SOURCEMAP: "false",
  ...process.env,
  PUBLIC_URL: process.env.PUBLIC_URL || "/",
  REACT_APP_MOCK: "true",
  REACT_APP_ENV: "test",
  REACT_APP_BROKER: broker
};

// react-scripts 3 uses a hash that OpenSSL 3 (Node 17 and later) disables by default.
if (Number(process.versions.node.split(".")[0]) >= 17) {
  env.NODE_OPTIONS = `${env.NODE_OPTIONS || ""} --openssl-legacy-provider`.trim();
}

function run(file, args) {
  const { status } = spawnSync(process.execPath, [require.resolve(file), ...args], { stdio: "inherit", env });
  if (status !== 0) process.exit(status || 1);
}

// Copies the chosen broker's contracts, texts and colours into place.
run("grunt/bin/grunt", [broker]);
run("react-scripts/bin/react-scripts.js", [command]);
