"use client";
import { useRef, useState } from "react";
import { api, ApiError, get } from "@/lib/api";
import { list, useApp, useData } from "@/lib/app";
import { useLang, type Text } from "@/lib/i18n";
import { HEARD_FROM, SPECIAL_BRANCH } from "@/lib/options";
import { check, choice, reference } from "@/lib/rules";
import type { Ref } from "@/lib/types";
import { Icon } from "../art";
import { ChoiceField, Group, ListField, Note, TextField } from "../fields";
import { ErrorSummary, Form } from "../form";
import { Progress } from "../motion";
import { Back, Button, Loading, StageScreen } from "../shell";
import { useSubmit } from "./shared";

type File64 = { mimetype: string; file: string };
type Branch = { brokerBranch: Ref | ""; acquaintance: string; description: string };
const DOCS: { id: string; title: Text; needed: boolean }[] = [
  { id: "1", title: ["تصویر شناسنامه", "Birth certificate"], needed: true },
  { id: "2", title: ["تصویر کارت ملی", "National ID card"], needed: true },
  { id: "3", title: ["سایر مدارک", "Other documents"], needed: false },
];
const LIMIT = 1024 * 1024;

export function Documents() {
  const app = useApp(), { t } = useLang(), { busy, submit } = useSubmit();
  const again = app.profile!.enableUpload === true, special = !!app.session!.claimedSpecialAccount;
  const [docs, setDocs] = useState<Record<string, string>>({});
  const [tries, setTries] = useState(0);
  const data = useData(async () => {
    const one = async (id: string) => {
      try {
        const r = await api<Partial<File64>>("GET", `/users/attachment/download/${app.profile!.userData}/${id}`);
        return r.file ? `data:${r.mimetype};base64,${r.file}` : "";
      } catch (e) {
        // "Nothing uploaded yet" is an error on the server, but not for us.
        if (e instanceof ApiError && e.status !== 0 && e.status !== 401 && e.status < 500) return "";
        throw e;
      }
    };
    const [files, branch] = await Promise.all([Promise.all(DOCS.map((d) => one(d.id))), get<{ brokerBranch?: Ref; informedBy?: { id: number; description?: string } }>("/users/authorizationBranch")]);
    setDocs(Object.fromEntries(DOCS.map((d, i) => [d.id, files[i]])));
    return { brokerBranch: special ? SPECIAL_BRANCH : (branch?.brokerBranch ?? ""), acquaintance: branch?.informedBy ? String(branch.informedBy.id) : "", description: branch?.informedBy?.description ?? "" } as Branch;
  });
  const missing = DOCS.filter((d) => d.needed && !docs[d.id]);
  const refuse = (e: React.SyntheticEvent) => { if (missing.length) { e.preventDefault(); setTries(tries + 1); } };
  const save = (v: Branch) => submit(async () => {
    await api("POST", "/users/saveUserBranch", { bid: (v.brokerBranch as Ref).id, informedById: v.acquaintance, description: v.description });
    app.setDraft("branch", null);
    await app.advance("documents");
  });
  const finishUpload = () => submit(async () => {
    await api("POST", "/users/disableUpload", {});
    await app.advance("documents");
  });
  return (
    <StageScreen bar={data.data && <><Back /><p />{again ? <Button busy={busy} onClick={(e) => (missing.length ? refuse(e) : void finishUpload())}>{t(["ثبت مدارک", "Submit documents"])}</Button> : <Button type="submit" form="branch" busy={busy} onClick={refuse}>{app.fixing ? t(["ذخیره", "Save"]) : t(["ادامه", "Continue"])}</Button>}</>}>
      {!data.data ? <Loading error={data.error} retry={data.reload} /> : <>
        {tries > 0 && missing.length > 0 && <ErrorSummary key={tries} issues={missing.map((d) => ({ id: "doc-" + d.id, text: t([`«${t(d.title)}» را بارگذاری کنید.`, `Upload your ${t(d.title).toLowerCase()}.`]) }))} />}
        {again && <Note kind="warn">{t(["کارشناس از شما خواسته است مدارک را دوباره بارگذاری کنید.", "Our staff asked you to upload your documents again."])}</Note>}
        <section className="group"><h2>{t(["تصویر مدارک", "Pictures of your documents"])}</h2>
          <ul className="tips"><li>{t(["نوشته ها کاملا خوانا باشد.", "Make sure all the text is readable."])}</li><li>{t(["فایل jpg یا png، حداکثر ۱ مگابایت.", "Use a jpg or png file, 1 MB or smaller."])}</li><li>{t(["اگر صفحه توضیحات شناسنامه نوشته ای دارد، آن را در «سایر مدارک» بگذارید.", "If the notes page of your birth certificate has writing on it, add it under “Other documents”."])}</li></ul>
          <div className="uploads">{DOCS.map((d) => <Upload key={d.id} {...d} src={docs[d.id]} onChange={(src) => setDocs((x) => ({ ...x, [d.id]: src }))} />)}</div>
        </section>
        {!again && (
          <Form<Branch> id="branch" draft="branch" values={data.data} locked={(f) => f === "brokerBranch" && !!data.data!.brokerBranch && (special || !!app.profile!.registerByLink)} check={(v) => check(v, { brokerBranch: reference(), acquaintance: choice() })} onSubmit={save}>
            <Group title={["مرکز پذیرش", "Your branch"]}>
              {special ? <div className="wide"><Note>{t(["چون حساب ویژه دارید، نیازی به مراجعه حضوری نیست.", "You don’t need to visit a branch, because you have the special account."])}</Note></div>
                : <ListField name="brokerBranch" label={["مرکز پذیرش حضوری", "Branch to visit"]} help={["با کارت ملی و شناسنامه به این مرکز مراجعه می کنید", "You’ll go there with your national ID card and birth certificate"]} load={() => list<{ brokerBranches: Ref[] }>("brokerBranch").then((x) => x.brokerBranches)} wide />}
              <ChoiceField name="acquaintance" label={["از چه راهی با ما آشنا شدید؟", "How did you hear about us?"]} options={HEARD_FROM} wide />
              <TextField name="description" label={["توضیحات", "Anything to add?"]} optional wide />
            </Group>
          </Form>
        )}
      </>}
    </StageScreen>
  );
}

function Upload({ id, title, needed, src, onChange }: { id: string; title: Text; needed: boolean; src?: string; onChange: (src: string) => void }) {
  const { t } = useLang(), app = useApp(), input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (f: () => Promise<void>) => {
    setError("");
    setBusy(true);
    try { await f(); } catch (e) { setError(app.fail(e)); }
    setBusy(false);
  };
  const choose = (file: File | undefined) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) return setError(t(["فقط فایل jpg یا png پذیرفته می شود.", "Choose a jpg or png file."]));
    if (file.size > LIMIT) return setError(t(["حجم فایل بیشتر از ۱ مگابایت است. تصویر کوچک تری انتخاب کنید.", "This file is larger than 1 MB. Choose a smaller picture."]));
    void run(async () => {
      const body = new FormData();
      body.append("file", file);
      await api("POST", "/users/attachment/files/" + id, body);
      onChange(await new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(file); }));
    });
  };
  const remove = () => run(async () => {
    await api("POST", "/users/attachment/delete/" + id, {});
    onChange("");
  });
  return (
    <div className={"upload" + (error ? " bad" : "")} role="group" aria-label={t(title)}>
      <h3>{t(title)}{!needed && <span className="opt"> ({t(["اختیاری", "optional"])})</span>}</h3>
      <div className="thumb" data-tilt="">{src ? <img src={src} alt={t(["تصویر بارگذاری شده", "Uploaded picture"]) + ": " + t(title)} /> : <Icon name="id" size={46} />}</div>
      <p className="help" role="status">{busy ? t(["در حال ارسال…", "Uploading…"]) : src ? t(["بارگذاری شد", "Uploaded"]) : t(["هنوز فایلی انتخاب نشده", "No file yet"])}</p>
      <div className="acts"><input ref={input} type="file" id={"doc-" + id} className="sr" accept="image/jpeg,image/png" disabled={busy} onChange={(e) => choose(e.target.files?.[0])} /><label htmlFor={"doc-" + id} className={"btn alt small" + (busy ? " go" : "")}>{src ? t(["تعویض", "Replace"]) : t(["انتخاب فایل", "Choose file"])}<Progress on={busy} /></label>
        {src && <button type="button" className="txt" disabled={busy} onClick={() => void remove()}>{t(["حذف", "Remove"])}</button>}</div>
      {error && <p className="err" role="alert"><Icon name="warn" size={20} /><span>{error}</span></p>}
    </div>
  );
}
