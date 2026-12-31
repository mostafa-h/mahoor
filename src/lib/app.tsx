"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, ApiError, get, setExpiredHandler, setToken } from "./api";
import { useLang, type Text } from "./i18n";
import { placeFor, STAGES, stageIndex, stageStatus, type Place, type Ready } from "./stages";
import { loadJson, loadSession, saveJson, saveSession } from "./storage";
import type { Profile, Session } from "./types";

export type SaveState = "idle" | "saving" | "saved" | "error";
type Toast = { text: string; kind: "good" | "stop" } | null;
export type Drafts = { ready?: Ready } & Record<string, unknown>;

type App = {
  status: "loading" | "out" | "in" | "offline";
  session: Session | null;
  profile: Profile | null;
  place: Place;
  fixing: boolean;
  ready: Ready;
  save: SaveState;
  toast: Toast;
  signIn: (s: Session) => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => void;
  updateSession: (p: Partial<Session>) => void;
  refresh: () => Promise<{ profile: Profile; session: Session }>;
  /** Opens a stage the customer may visit. `fix` returns to the review afterwards. */
  open: (p: Place, fix?: boolean) => void;
  /** Goes on after a stage has been saved on the server. */
  advance: (from: Place) => Promise<void>;
  draft: <T>(key: string) => T | null;
  setDraft: (key: string, value: unknown) => void;
  setReady: (r: Ready) => void;
  setSave: (s: SaveState) => void;
  notify: (text: string, kind?: "good" | "stop") => void;
  fail: (e: unknown) => string;
  can: (p: Place) => boolean;
  /** Changes when the demo tools replace data, so the open screen loads again. */
  version: number;
  reload: () => Promise<void>;
  fillDraft: (key: string, value: unknown) => void;
};
const Ctx = createContext<App | null>(null);
export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp needs AppProvider");
  return c;
}

const DRAFT = "nexus-draft";
const MESSAGES: Record<string, Text> = {
  offline: ["ارتباط با سرور برقرار نشد. اینترنت خود را بررسی و دوباره تلاش کنید.", "We couldn’t reach the server. Check your connection and try again."],
  unknown: ["خطا در عملیات! لطفا لحظاتی بعد دوباره تلاش کنید.", "Something went wrong. Please try again in a moment."],
  captcha: ["کد امنیتی اشتباه است", "The security code is wrong"],
  expired: ["زمان نشست شما تمام شد. لطفا دوباره وارد شوید.", "Your session has ended. Please sign in again."],
};

export function AppProvider({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const [status, setStatus] = useState<App["status"]>("loading");
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [place, setPlace] = useState<Place>("start");
  const [fixing, setFixing] = useState(false);
  const [ready, setReadyState] = useState<Ready>({});
  const [save, setSave] = useState<SaveState>("idle");
  const [toast, setToast] = useState<Toast>(null);
  const [version, setVersion] = useState(0);
  const live = useRef({ session, profile, ready });
  live.current = { session, profile, ready };

  const notify = useCallback((text: string, kind: "good" | "stop" = "good") => setToast({ text, kind }), []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), toast.kind === "good" ? 5000 : 9000);
    return () => clearTimeout(id);
  }, [toast]);

  // A problem on one screen says nothing about the next one.
  useEffect(() => setToast((x) => (x?.kind === "stop" && status === "in" ? null : x)), [place, status]);

  const fail = useCallback(
    (e: unknown): string => {
      if (e instanceof ApiError) {
        if (e.handled) return "";
        if (e.status === 0) return t(MESSAGES.offline);
        if (e.message === "Invalid captcha") return t(MESSAGES.captcha);
        return e.message || t(MESSAGES.unknown);
      }
      console.error(e);
      return t(MESSAGES.unknown);
    },
    [t],
  );

  const keep = useCallback((s: Session | null) => {
    live.current.session = s;
    setSession(s);
    setToken(s?.jwt ?? null);
    void saveSession(s && JSON.stringify(s));
  }, []);

  const leave = useCallback((clearDrafts: boolean) => {
    if (clearDrafts) saveJson(DRAFT, null);
    keep(null);
    setProfile(null);
    setReadyState({});
    setFixing(false);
    setSave("idle");
    setStatus("out");
  }, [keep]);

  useEffect(() => {
    // Answers typed so far are kept, so signing in again continues where the customer stopped.
    setExpiredHandler(() => {
      leave(false);
      notify(t(MESSAGES.expired), "stop");
    });
  }, [leave, notify, t]);

  const refresh = useCallback(async () => {
    const p = await get<Profile>("/users/getUserProfile");
    live.current.profile = p;
    setProfile(p);
    return { profile: p, session: live.current.session! };
  }, []);

  const start = useCallback(async () => {
    const { profile: p, session: s } = await refresh();
    const saved = loadJson<Drafts & { user?: string }>(DRAFT);
    if (saved && saved.user !== p.userData) saveJson(DRAFT, null);
    const r = (saved?.user === p.userData && saved.ready) || {};
    setReadyState(r);
    const home = placeFor(p, s);
    setPlace(home === "identity" && r.identity ? "contact" : home === "work" && r.work ? "finances" : home);
    setStatus("in");
  }, [refresh]);

  const begin = useCallback(async () => {
    setStatus("loading");
    const raw = await loadSession();
    if (!raw) return setStatus("out");
    try {
      keep(JSON.parse(raw) as Session);
      await start();
    } catch (e) {
      if (e instanceof ApiError && e.status !== 401) setStatus("offline");
      else leave(false);
    }
  }, [keep, leave, start]);
  useEffect(() => void begin(), [begin]);

  const can = useCallback((p: Place) => {
    const { profile: pr, session: s, ready: r } = live.current;
    if (!pr || !s) return false;
    if (p === placeFor(pr, s)) return true;
    if (p === "start") return pr.userState === "ProfileCreated";
    if (stageIndex(p) < 0) return false;
    // After the final submission nothing can be edited any more, unless staff reopen the exam or the upload.
    if (pr.userState === "WaitingForConfirmation") return false;
    return stageStatus(p as (typeof STAGES)[number]["id"], pr, s, r) !== "locked";
  }, []);

  const open = useCallback((p: Place, fix = false) => {
    if (!can(p)) return;
    setFixing(fix);
    setSave("idle");
    setPlace(p);
  }, [can]);

  const draft = useCallback(<T,>(key: string) => {
    const d = loadJson<Drafts & { user?: string }>(DRAFT);
    return d && d.user === live.current.profile?.userData ? ((d[key] as T | undefined) ?? null) : null;
  }, []);
  const setDraft = useCallback((key: string, value: unknown) => {
    const user = live.current.profile?.userData;
    if (!user) return;
    const old = loadJson<Drafts & { user?: string }>(DRAFT);
    const d = { ...(old?.user === user ? old : {}), user, [key]: value ?? undefined };
    if (!saveJson(DRAFT, d)) setSave("error");
  }, []);
  const setReady = useCallback((r: Ready) => {
    const next = { ...live.current.ready, ...r };
    live.current.ready = next;
    setReadyState(next);
    setDraft("ready", next);
  }, [setDraft]);

  const advance = useCallback(async (from: Place) => {
    const { profile: p, session: s } = await refresh();
    const home = placeFor(p, s), next = STAGES[stageIndex(from) + 1]?.id;
    setFixing(false);
    setSave("saved");
    // A stage saved again leads to the next one; the newest open stage is always the limit.
    setPlace(!fixing && next && home !== from && stageIndex(next) < stageIndex(home) ? next : home);
  }, [fixing, refresh]);

  const value = useMemo<App>(() => ({
    status, session, profile, place, fixing, ready, save, toast, refresh, open, advance, draft, setDraft, setReady, setSave, notify, fail, can, version,
    reload: async () => { await start(); setVersion((v) => v + 1); },
    fillDraft: (key, v) => { setVersion((n) => n + 1); queueMicrotask(() => setDraft(key, v)); },
    retry: () => void begin(),
    updateSession: (p) => live.current.session && keep({ ...live.current.session, ...p }),
    signIn: async (s) => {
      keep(s);
      try {
        await start();
      } catch (e) {
        keep(null);
        throw e;
      }
    },
    signOut: async () => {
      await api("POST", "/users/logout", {}).catch(() => undefined);
      leave(true);
    },
  }), [status, session, profile, place, fixing, ready, save, toast, refresh, open, advance, draft, setDraft, setReady, notify, fail, can, version, begin, keep, start, leave]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Loads data for a screen. `error` is a ready sentence; `reload` tries again. */
export function useData<T>(load: () => Promise<T>) {
  const { fail } = useApp();
  const [state, set] = useState<{ data?: T; error?: string }>({});
  const ref = useRef(load);
  const reload = useCallback(() => {
    let on = true;
    set((s) => ({ data: s.data }));
    ref.current().then((data) => on && set({ data }), (e) => on && set({ error: fail(e) }));
    return () => { on = false; };
  }, [fail]);
  useEffect(() => reload(), []); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, reload };
}

/** Lists such as cities and banks do not change while the app is open. */
const lists = new Map<string, Promise<unknown>>();
export function list<T>(path: string): Promise<T> {
  if (!lists.has(path)) {
    const p = get<T>("/basicInfo/" + path);
    p.catch(() => lists.delete(path));
    lists.set(path, p);
  }
  return lists.get(path) as Promise<T>;
}

/** Seconds left before another SMS can be requested. */
export function useCountdown(seconds: number) {
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!until) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [until]);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  return { left, start: () => { setNow(Date.now()); setUntil(Date.now() + seconds * 1000); }, text: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` };
}
