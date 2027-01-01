"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FormProvider, useForm, type DefaultValues, type FieldValues, type UseFormReturn } from "react-hook-form";
import { useApp } from "@/lib/app";
import { useLang, type Text } from "@/lib/i18n";
import { errorText, resolver } from "@/lib/rules";
import { Icon } from "./art";
import { FormInfoContext, type FormInfo } from "./fields";

function flatten(errors: object, path = ""): [string, string][] {
  return Object.entries(errors).flatMap(([k, v]) => {
    if (!v || typeof v !== "object" || k === "ref") return [];
    return typeof (v as { message?: unknown }).message === "string" ? [[path + k, (v as { message: string }).message] as [string, string]] : flatten(v, path + k + ".");
  });
}

/** `again` changes with every failed attempt, and moves the focus here once more. */
export function ErrorSummary({ issues, again }: { issues: { id: string; text: string }[]; again: number }) {
  const { t, n } = useLang(), box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), [again]);
  return (
    <div className="slip first"><div><div className="msg stop" ref={box} tabIndex={-1} role="alert"><Icon name="warn" /><div>
      <b>{t([`${n(issues.length)} مورد را بررسی کنید`, issues.length === 1 ? "Check 1 answer" : `Check ${issues.length} answers`])}</b>
      <ul>{issues.map((x) => <li key={x.id}><a href={"#" + x.id} onClick={(e) => { e.preventDefault(); const el = document.getElementById(x.id); (el?.matches("fieldset") ? el.querySelector<HTMLElement>("input") : el)?.focus(); el?.scrollIntoView({ block: "center" }); }}>{x.text}</a></li>)}</ul>
    </div></div></div></div>
  );
}

type Props<T extends FieldValues> = {
  id: string;
  values: T;
  check: (v: T, skip: (f: string) => boolean) => Record<string, string>;
  /** Fields Sejam filled in. They are shown, but cannot be changed or fail a check. */
  locked?: (field: string) => boolean;
  draft?: string;
  onSubmit: (v: T) => Promise<void>;
  children: ReactNode | ((form: UseFormReturn<T>) => ReactNode);
};

export function Form<T extends FieldValues>({ id, values, check, locked, draft, onSubmit, children }: Props<T>) {
  const app = useApp(), { t } = useLang();
  const [tries, setTries] = useState(0);
  const [first] = useState(() => {
    const saved = draft ? app.draft<Partial<T>>(draft) : null;
    return { ...values, ...saved, ...Object.fromEntries(Object.entries(values).filter(([k]) => locked?.(k))) } as T;
  });
  const info = useMemo<FormInfo>(() => ({ labels: new Map<string, Text>(), locked: locked ?? (() => false) }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = useMemo(() => resolver<T>((v) => check(v, info.locked)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const form = useForm<T>({ defaultValues: first as DefaultValues<T>, resolver: run, mode: "onTouched", shouldFocusError: false });

  const { setDraft, setSave } = app;
  useEffect(() => {
    if (!draft) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const store = () => { timer = undefined; setSave("saved"); setDraft(draft, form.getValues()); };
    const off = form.subscribe({ formState: { values: true }, callback: () => { setSave("saving"); clearTimeout(timer); timer = setTimeout(store, 400); } });
    return () => { off(); if (timer) { clearTimeout(timer); store(); } };
  }, [draft, form, setDraft, setSave]);

  const issues = tries ? flatten(form.formState.errors).map(([path, m]) => {
    const label = t(info.labels.get(path) ?? ["این مورد", "This answer"]), text = t(errorText(m, label));
    return { id: path.replace(/\./g, "-"), text: text.includes(label) ? text : `${label}: ${text}` };
  }) : [];
  const submit = form.handleSubmit(async (v) => {
    try {
      await onSubmit(v);
    } catch (e) {
      const m = app.fail(e);
      if (m) app.notify(m, "stop");
    }
  }, () => setTries((n) => n + 1));
  return (
    <FormInfoContext.Provider value={info}>
      <FormProvider {...form}>
        <form id={id} className="form" noValidate autoComplete="off" onSubmit={(e) => { e.stopPropagation(); void submit(e); }}>
          {issues.length > 0 && <ErrorSummary again={tries} issues={issues} />}
          {typeof children === "function" ? children(form) : children}
        </form>
      </FormProvider>
    </FormInfoContext.Provider>
  );
}
