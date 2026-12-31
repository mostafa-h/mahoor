import { isTauri, MOCK } from "./config";

/**
 * Where things are kept:
 *  - sign-in on the desktop: the operating system's keychain (see src-tauri/src/lib.rs)
 *  - sign-in on the web, and unsaved answers everywhere: sessionStorage, which is cleared when the tab or app closes
 */
const SESSION = "nexus-session";
const useKeychain = () => isTauri() && !MOCK;

export async function loadSession(): Promise<string | null> {
  if (useKeychain()) {
    const { invoke } = await import("@tauri-apps/api/core");
    return invoke<string | null>("session_load").catch(() => null);
  }
  return sessionStorage.getItem(SESSION);
}

export async function saveSession(value: string | null) {
  if (useKeychain()) {
    const { invoke } = await import("@tauri-apps/api/core");
    // Without a keychain (some Linux desktops, phones) the sign-in lasts until the app closes.
    await invoke("session_save", { value }).catch(() => undefined);
    return;
  }
  if (value) sessionStorage.setItem(SESSION, value);
  else sessionStorage.removeItem(SESSION);
}

export function loadJson<T>(key: string): T | null {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}
export function saveJson(key: string, value: unknown): boolean {
  try {
    if (value == null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
