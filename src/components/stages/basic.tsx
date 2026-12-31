"use client";
import { api, get } from "@/lib/api";
import { list, useApp, useData } from "@/lib/app";
import { basicBody, contactFrom, identityFrom, type Contact, type Identity } from "@/lib/convert";
import { CERT_LETTERS, EDUCATION, GENDERS, PROOFS } from "@/lib/options";
import { checkContact, checkIdentity } from "@/lib/rules";
import type { BasicInfo, Ref } from "@/lib/types";
import { useLang } from "@/lib/i18n";
import { Icon } from "../art";
import { CheckField, ChoiceField, DateField, Group, ListField, SelectField, TextField } from "../fields";
import { Form } from "../form";
import { Back, Button, Loading, StageScreen } from "../shell";
import { useLocks, useSubmit } from "./shared";

const cities = () => list<Ref[]>("cities");

/** The server takes identity and contact details in one request, so the first stage waits in the draft until both are complete. */
export function BasicStage({ part }: { part: "identity" | "contact" }) {
  const app = useApp(), { t } = useLang(), data = useData(() => get<BasicInfo>("/users/getBasicInfo"));
  const { busy, submit } = useSubmit(), server = data.data;
  const locked = useLocks(server?.notFilledInSejam);

  const send = async (i: Identity, c: Contact) => {
    const update = app.profile!.userState !== "ProfileCreated" || app.session!.status;
    await api("POST", update ? "/users/updateBasicInfo" : "/users/registerBasicInfo", basicBody(i, c));
    app.setDraft("identity", null);
    app.setDraft("contact", null);
    await app.advance(part);
  };
  const saveIdentity = (v: Identity) => submit(async () => {
    app.setDraft("identity", v);
    app.setReady({ identity: true });
    const contact = { ...contactFrom(server!), ...app.draft<Contact>("contact") };
    // Already registered: save this change by itself. Otherwise go on and send both parts together.
    if (app.profile!.userState !== "ProfileCreated" && !Object.keys(checkContact(contact, locked)).length) await send(v, contact);
    else app.open("contact", app.fixing);
  });
  const saveContact = (v: Contact) => submit(() => send({ ...identityFrom(server!), ...app.draft<Identity>("identity") }, v));

  return (
    <StageScreen bar={server && <><Back /><p>{t(["پاسخ ها خودکار ذخیره می شوند", "Answers save as you type"])}</p><Button type="submit" form="basic" busy={busy}>{app.fixing ? t(["ذخیره", "Save"]) : t(["ادامه", "Continue"])}</Button></>}>
      {!server ? <Loading error={data.error} retry={data.reload} />
        : part === "identity" ? <IdentityForm values={identityFrom(server)} locked={locked} onSubmit={saveIdentity} />
        : <ContactForm values={contactFrom(server)} locked={locked} onSubmit={saveContact} />}
    </StageScreen>
  );
}

type FormProps<T> = { values: T; locked: (f: string) => boolean; onSubmit: (v: T) => Promise<void> };

function IdentityForm({ values, locked, onSubmit }: FormProps<Identity>) {
  return (
    <Form<Identity> id="basic" draft="identity" values={values} locked={(f) => locked(LOCK_NAMES[f] ?? f) && !!values[f as keyof Identity]} check={checkIdentity} onSubmit={onSubmit}>
      {(form) => {
        const [hasAgent, type, letters] = form.watch(["hasAgent", "agentType", "stockCodeChar"]);
        return <>
          <Group title={["نام شما", "Your name"]}>
            <TextField name="firstName" label={["نام", "First name"]} help={["به فارسی، مطابق شناسنامه", "In Persian, as on your birth certificate"]} icon="person" auto="given-name" />
            <TextField name="lastName" label={["نام خانوادگی", "Last name"]} help={["به فارسی، مطابق شناسنامه", "In Persian, as on your birth certificate"]} icon="person" auto="family-name" />
            <TextField name="fatherName" label={["نام پدر", "Father’s name"]} help={["به فارسی", "In Persian"]} />
            <ChoiceField name="gender" label={["جنسیت", "Gender"]} options={GENDERS} />
          </Group>
          <Group title={["تولد", "Birth"]}>
            <DateField name="birthDate" label={["تاریخ تولد", "Date of birth"]} past />
            <ListField name="placeOfBirth" label={["محل تولد", "Place of birth"]} load={cities} />
          </Group>
          <Group title={["شناسنامه", "Birth certificate"]}>
            <TextField name="shNumber" label={["شماره شناسنامه", "Certificate number"]} numeric max={10} icon="id" />
            <ListField name="placeOfIssue" label={["محل صدور", "Place of issue"]} load={cities} />
            <SelectField name="seriShChar" label={["حرف سری", "Series letter"]} options={CERT_LETTERS} />
            <TextField name="seriSh" label={["عدد سری", "Series number"]} numeric max={2} optional />
            <TextField name="serial" label={["سریال", "Serial number"]} help={["شش رقم کنار سری شناسنامه", "The six digits next to the series"]} numeric max={6} />
          </Group>
          <Group><ChoiceField name="educationLevel" label={["آخرین مدرک تحصیلی", "Highest education level"]} options={EDUCATION} wide /></Group>
          <Group title={["کد سهامداری", "Shareholder code"]}>
            <TextField name="stockCodeChar" label={["بخش حروف", "Letters"]} help={["اگر پیش تر سهام خریده اید", "Only if you already own shares"]} optional max={5} />
            <TextField name="stockCode" label={["بخش عدد", "Numbers"]} help={["پنج رقم", "Five digits"]} numeric max={5} optional={!letters} />
          </Group>
          <Group title={["نماینده", "Representative"]}>
            <CheckField name="hasAgent" label={["شخص دیگری به نمایندگی از من ثبت نام می کند", "Someone else is registering on my behalf"]} help={["مانند ولی، قیم یا وکیل", "For example a parent, guardian or attorney"]} wide />
            {hasAgent && <>
              <ChoiceField name="agentType" label={["نوع نماینده", "Type of representative"]} options={[["Real", ["شخص حقیقی", "A person"]], ["Legal", ["شخص حقوقی", "A company"]]]} wide />
              <TextField name="agentFirstName" label={["نام نماینده", "Representative’s first name"]} />
              <TextField name="agentLastName" label={["نام خانوادگی نماینده", "Representative’s last name"]} />
              <TextField name="agentId" label={type === "Legal" ? ["شناسه ملی", "Company national ID"] : ["کد ملی نماینده", "Representative’s national ID"]} help={type === "Legal" ? ["یازده رقم", "11 digits"] : ["ده رقم", "10 digits"]} numeric max={11} />
              <SelectField name="documentType" label={["مدرک نمایندگی", "Proof of authority"]} options={PROOFS} />
              <DateField name="expirationDate" label={["پایان نمایندگی", "Authority ends on"]} />
              <TextField name="description" label={["توضیحات", "Description"]} />
            </>}
          </Group>
        </>;
      }}
    </Form>
  );
}
/** Names Sejam uses for fields that are called something else here. */
const LOCK_NAMES: Record<string, string> = { stockCodeChar: "stockCode" };


function ContactForm({ values, locked, onSubmit }: FormProps<Contact>) {
  return (
    <Form<Contact> id="basic" draft="contact" values={values} locked={(f) => locked(f) && !!values[f as keyof Contact]} check={checkContact} onSubmit={onSubmit}>
      {(form) => {
        const [country, province, city] = form.watch(["country", "province", "city"]);
        const clear = (...names: ("province" | "city" | "section")[]) => names.forEach((x) => form.setValue(x, "", { shouldDirty: true }));
        return <>
          <Group title={["راه های تماس", "How to reach you"]}>
            <TextField name="mobile" label={["تلفن همراه", "Mobile number"]} help={["ده رقم، بدون صفر اول", "10 digits, without the first zero"]} numeric max={10} icon="phone" auto="tel-national" />
            <TextField name="email" label={["نشانی ایمیل", "Email address"]} type="email" ltr icon="mail" auto="email" placeholder={["name@example.com", "name@example.com"]} />
            <TextField name="cityPrefix" label={["کد شهر", "Area code"]} help={["نمونه: 021", "For example 021"]} numeric max={3} />
            <TextField name="tel" label={["تلفن ثابت", "Landline"]} help={["هشت رقم", "8 digits"]} numeric max={8} />
          </Group>
          <Group title={["محل زندگی", "Where you live"]}>
            <ListField name="country" label={["کشور", "Country"]} load={() => list<Ref[]>("countries")} onPick={() => clear("province", "city", "section")} />
            <ListField key={"p" + (country && country.id)} name="province" label={["استان", "Province"]} disabled={!country} load={() => list<Ref[]>(`provinces/${country && country.id}`)} onPick={() => clear("city", "section")} />
            <ListField key={"c" + (province && province.id)} name="city" label={["شهر", "City"]} disabled={!province} load={() => list<Ref[]>(`cities/${country && country.id}/${province && province.id}`)} onPick={() => clear("section")} />
            <ListField key={"s" + (city && city.id)} name="section" label={["بخش", "District"]} optional disabled={!city} load={() => list<Ref[]>(`getSections/${country && country.id}/${province && province.id}/${city && city.id}`)} />
          </Group>
          <Group title={["نشانی پستی", "Postal address"]}>
            <TextField name="remnantAddress" label={["خیابان", "Street"]} help={["به فارسی", "In Persian"]} wide icon="pin" />
            <TextField name="alley" label={["کوچه", "Alley"]} help={["به فارسی", "In Persian"]} />
            <TextField name="plaque" label={["پلاک", "Building number"]} numeric max={30} />
            <TextField name="postalCode" label={["کد پستی", "Postal code"]} help={["ده رقم", "10 digits"]} numeric max={10} auto="postal-code" />
          </Group>
          <Privacy />
        </>;
      }}
    </Form>
  );
}
function Privacy() {
  const { t } = useLang();
  return <p className="msg sec"><Icon name="shield" /><span><b>{t(["چرا این ها را می پرسیم؟", "Why we ask"])}</b>{t(["کد تایید، نتیجه ثبت نام و نامه های رسمی به این نشانی ها فرستاده می شود.", "Codes, the result of your registration and official letters are sent here."])}</span></p>;
}
