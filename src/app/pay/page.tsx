"use client";
import { useEffect, useRef } from "react";
import { BROKER } from "@/lib/config";

/** Opened by the desktop app in a window of its own: hands the payment token to the payment gateway. */
export default function Pay() {
  const form = useRef<HTMLFormElement>(null), token = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const value = decodeURIComponent(location.hash.slice(1));
    if (!value || !form.current || !token.current) return;
    token.current.value = value;
    form.current.submit();
  }, []);
  return <main><p>در حال انتقال به صفحه پرداخت… Opening the payment page…</p><form ref={form} method="post" action={BROKER.payment}><input ref={token} type="hidden" name="paymentToken" /></form></main>;
}
