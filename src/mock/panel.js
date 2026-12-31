/**
 * The floating "Demo" panel: jump to any screen and switch between cases.
 * Plain DOM on purpose, so it cannot interfere with the app's own React tree.
 */
import { settings, setSettings } from "./db";

const SCREENS = [
  ["Before sign-in", [
    ["login", "Sign in"],
    ["registration", "Register"],
    ["forgot", "Forgot password"],
    ["error", "Error page"]
  ]],
  ["Registration steps", [
    ["intro", "Start (Sejam lookup)"],
    ["basic", "1. Basic info"],
    ["financial", "2. Financial info"],
    ["contracts", "3. Contracts"],
    ["exam", "4. Exam"],
    ["documents", "5. Documents"],
    ["confirm", "6. Confirmation"],
    ["sejam", "7. Sejam"],
    ["end", "End page"]
  ]],
  ["Special cases", [
    ["retryExam", "Exam reopened by staff"],
    ["reupload", "Documents sent back"],
    ["expire", "Expire the session"]
  ]]
];

const CSS = `
.mock-panel{position:fixed;left:8px;top:8px;z-index:99999;direction:ltr;text-align:left;font:13px/1.4 system-ui,sans-serif;color:#1d2733}
.mock-panel *{box-sizing:border-box;font-family:inherit}
.mock-panel__toggle{border:0;border-radius:14px;padding:5px 12px;background:#1d2733;color:#fff;font-size:12px;font-weight:600;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}
.mock-panel__body{width:270px;max-width:calc(100vw - 24px);max-height:calc(100vh - 80px);overflow:auto;margin-top:8px;padding:12px;background:#fff;border-radius:10px;box-shadow:0 6px 28px rgba(0,0,0,.3)}
.mock-panel__body[hidden]{display:none}
.mock-panel h6{margin:12px 0 6px;font-size:12px;font-weight:700;color:#5a6b7d}
.mock-panel h6:first-child{margin-top:0}
.mock-panel__grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.mock-panel__grid button,.mock-panel__reset{border:1px solid #cdd6e0;border-radius:6px;padding:6px 8px;background:#f6f8fa;color:#1d2733;font-size:12px;text-align:left;cursor:pointer}
.mock-panel__grid button:hover,.mock-panel__reset:hover{background:#e4eaf1}
.mock-panel button:focus-visible,.mock-panel select:focus-visible,.mock-panel input:focus-visible{outline:2px solid #2f6fde;outline-offset:1px}
.mock-panel label{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:12px;color:#1d2733;cursor:pointer}
.mock-panel select{flex:1;min-width:0;padding:4px;border:1px solid #cdd6e0;border-radius:6px;background:#fff;font-size:12px}
.mock-panel p{margin:8px 0;font-size:12px;color:#5a6b7d}
.mock-panel__reset{width:100%;margin-top:4px;text-align:center}
@media (max-width:767px){.mock-panel{left:4px;top:2px}.mock-panel__toggle{padding:2px 8px;font-size:10px}}
.mock-toast{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:100000;direction:ltr;padding:10px 16px;border-radius:8px;background:#1d2733;color:#fff;font:13px system-ui,sans-serif}
`;

function el(tag, props, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  children.forEach(child => node.append(child));
  return node;
}

export function toast(text) {
  const node = el("div", { className: "mock-toast", textContent: text });
  node.setAttribute("role", "status");
  document.body.append(node);
  setTimeout(() => node.remove(), 4000);
}

export default function installPanel({ goTo, applySettings, resetAll }) {
  const change = patch => {
    setSettings(patch);
    applySettings();
  };

  const checkbox = (name, text) =>
    el("label", {}, [
      el("input", { type: "checkbox", checked: settings()[name], onchange: e => change({ [name]: e.target.checked }) }),
      text
    ]);

  const sejam = el("select", { onchange: e => change({ sejam: e.target.value }) });
  [["none", "Not registered"], ["registered", "Registered"], ["failed", "Lookup failed"]].forEach(([value, text]) =>
    sejam.append(el("option", { value, textContent: text, selected: settings().sejam === value }))
  );

  const body = el("div", { className: "mock-panel__body", hidden: true, id: "mock-panel-body" });
  SCREENS.forEach(([title, items]) => {
    body.append(
      el("h6", { textContent: title }),
      el("div", { className: "mock-panel__grid" },
        items.map(([id, text]) => {
          const button = el("button", { type: "button", textContent: text, onclick: () => goTo(id) });
          button.dataset.screen = id;
          return button;
        }))
    );
  });
  body.append(
    el("h6", { textContent: "Settings" }),
    el("label", {}, ["Sejam", sejam]),
    checkbox("prefill", "Fill forms with sample data"),
    checkbox("agent", "Customer has a representative"),
    checkbox("failExam", "Fail the exam"),
    el("p", { textContent: 'Any ID, password, captcha or SMS code works. Enter 0000 to see the error.' }),
    el("button", { type: "button", className: "mock-panel__reset", textContent: "Reset all demo data", onclick: resetAll })
  );

  const toggle = el("button", { type: "button", className: "mock-panel__toggle", textContent: "Demo" });
  const setOpen = open => {
    body.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.setAttribute("aria-controls", "mock-panel-body");
  toggle.onclick = () => setOpen(body.hidden);
  setOpen(false);

  document.head.append(el("style", { textContent: CSS }));
  document.body.append(el("div", { className: "mock-panel" }, [toggle, body]));
}
