import { API_URL, isTauri, MOCK } from "./config";

export class ApiError extends Error {
  constructor(readonly status: number, message: string, /** The customer was already told that the session ended. */ readonly handled = false) {
    super(message);
  }
}

let token: string | null = null;
let onExpired: () => void = () => undefined;
export const setToken = (t: string | null) => {
  token = t;
};
export const setExpiredHandler = (f: () => void) => {
  onExpired = f;
};

/** On the desktop the request is made by Rust, so the server needs no CORS setup. */
async function send(url: string, init: RequestInit): Promise<Response> {
  if (!isTauri()) return fetch(url, init);
  const { fetch: nativeFetch } = await import("@tauri-apps/plugin-http");
  return nativeFetch(url, init);
}

type Body = Record<string, unknown> | FormData;
type Reply = { status?: number; message?: unknown; error?: string } & Record<string, unknown>;

/** The server lists several problems as {error: "Bad Request", message: ["fieldName..: text"]}. */
function problem(r: Reply | null): string {
  if (r?.error === "Bad Request" && Array.isArray(r.message)) return r.message.map((m) => String(m).substring(11).trim()).join("\n");
  return r?.error ?? "";
}

export async function api<T = Reply>(method: "GET" | "POST", path: string, body?: Body): Promise<T> {
  let status: number;
  let reply: Reply | null = null;
  if (MOCK) {
    const { respond } = await import("./mock/server");
    [status, reply] = await respond(method, path, body);
  } else {
    const form = body instanceof FormData;
    let res: Response;
    try {
      res = await send(API_URL + path, {
        method,
        headers: { ...(form || !body ? {} : { "Content-Type": "application/json" }), ...(token ? { authorization: "bearer " + token } : {}) },
        body: form ? body : body && JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, "");
    }
    status = res.status;
    reply = (await res.json().catch(() => null)) as Reply | null;
  }
  // Some failures arrive as HTTP 200 with the real status inside the body.
  const real = status >= 400 ? status : Number(reply?.status) >= 400 ? Number(reply!.status) : status;
  if (real >= 400) {
    const ended = real === 401 && !!token;
    if (ended) onExpired();
    throw new ApiError(real, problem(reply), ended);
  }
  return (reply ?? {}) as T;
}

/** For the many endpoints that answer {status, message: <data>}. */
export const get = async <T>(path: string) => (await api<{ message: T }>("GET", path)).message;
