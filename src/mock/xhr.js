/**
 * Answers the app's XMLHttpRequest calls from the fake server.
 * The screens use XMLHttpRequest directly, so axios-mock-adapter cannot reach them.
 * Requests that are not backend calls go to the network as usual.
 */
import { isBackendCall, respond } from "./handlers";

const DELAY = 250;

const readFile = file =>
  new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({ file: { mimetype: file.type, file: String(reader.result).split(",")[1] } });
    reader.onerror = () => resolve({});
    reader.readAsDataURL(file);
  });

function parseBody(data) {
  if (data instanceof FormData) {
    const file = data.get("file");
    return file instanceof Blob ? readFile(file) : Promise.resolve({});
  }
  try {
    return Promise.resolve(JSON.parse(data) || {});
  } catch (e) {
    return Promise.resolve({});
  }
}

export default function installXhr() {
  const proto = window.XMLHttpRequest.prototype;
  const realOpen = proto.open;
  const realSend = proto.send;

  proto.open = function(method, url, ...rest) {
    const target = new URL(url, window.location.href);
    const verb = String(method).toUpperCase();
    this.__mock =
      target.origin === window.location.origin && isBackendCall(verb, target.pathname)
        ? { method: verb, path: target.pathname }
        : null;
    return realOpen.call(this, method, url, ...rest);
  };

  proto.send = function(data) {
    const call = this.__mock;
    if (!call) {
      return realSend.call(this, data);
    }
    parseBody(data).then(body =>
      setTimeout(() => {
        const [status, answer] = respond(call.method, call.path, body);
        const text = JSON.stringify(answer);
        const values = { readyState: 4, status, statusText: status < 400 ? "OK" : "Error", response: text, responseText: text };
        Object.keys(values).forEach(name =>
          Object.defineProperty(this, name, { configurable: true, value: values[name] })
        );
        ["readystatechange", "load", "loadend"].forEach(type => this.dispatchEvent(new Event(type)));
      }, DELAY)
    );
  };
}
