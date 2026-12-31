"use client";
import { useCallback, useState } from "react";
import { useApp } from "@/lib/app";

/** Sejam lists the fields it did NOT fill in. Everything else came from Sejam and stays as it is. */
export function useLocks(open: string[] | undefined) {
  const { session } = useApp(), on = !!(open && session?.isAuthorizedInSejam && session.status);
  return useCallback((field: string) => on && !open!.includes(field), [on, open]);
}

/** Runs a request once at a time and shows what went wrong. */
export function useSubmit() {
  const app = useApp(), [busy, setBusy] = useState(false);
  const submit = async (f: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await f();
    } catch (e) {
      app.setSave("error");
      const m = app.fail(e);
      if (m) app.notify(m, "stop");
    }
    setBusy(false);
  };
  return { busy, submit };
}
