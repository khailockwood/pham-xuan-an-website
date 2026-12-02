import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageTitle } from "@/hooks/use-page-title";
import { contactErrors, contactIntro, ui } from "@/content/site";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Field = "name" | "email" | "subject" | "message";
type ErrorKey = keyof typeof contactErrors;

/* Plain checks, each returning the key of its message in `contactErrors`, so
   the error a reader sees is written in their language. The email test is
   deliberately loose (something@something.something): the reader's own email
   app is the real check. */
const LIMITS: Record<Field, number> = { name: 100, email: 255, subject: 150, message: 2000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const check = (form: Record<Field, string>): Partial<Record<Field, ErrorKey>> => {
  const errors: Partial<Record<Field, ErrorKey>> = {};
  for (const field of Object.keys(LIMITS) as Field[]) {
    const value = form[field].trim();
    if (!value) errors[field] = `${field}Missing` as ErrorKey;
    else if (value.length > LIMITS[field]) errors[field] = `${field}Long` as ErrorKey;
  }
  if (!errors.email && !EMAIL.test(form.email.trim())) errors.email = "emailInvalid";
  return errors;
};

const Contact = () => {
  const { t } = useLanguage();
  usePageTitle({ en: "Contact", vi: "Liên hệ" });
  const [form, setForm] = useState<Record<Field, string>>({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, ErrorKey>>>({});
  const [sent, setSent] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = check(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setSent(false);
      return;
    }
    setErrors({});
    const data = { name: form.name.trim(), email: form.email.trim(), subject: form.subject.trim(), message: form.message.trim() };
    const body = `From: ${data.name} <${data.email}>\n\n${data.message}`;
    // TODO: confirm this mailbox exists and is monitored before launch.
    window.location.href = `mailto:contact@phamxuananproject.org?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const field = (key: Field) => ({
    id: `contact-${key}`,
    value: form[key],
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `contact-${key}-error` : undefined,
    className: "border-strong bg-background",
  });

  return (
    <div className="container max-w-2xl py-section lg:py-section-lg">
      <h1 className="font-display text-title">{t({ en: "Contact", vi: "Liên hệ" })}</h1>
      <p className="prose-measure mb-10 mt-5 text-ink-soft">{t(contactIntro)}</p>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Row id="contact-name" label={t(ui.name)} error={errors.name && t(contactErrors[errors.name])}>
          <Input {...field("name")} autoComplete="name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Row>
        <Row id="contact-email" label={t(ui.email)} error={errors.email && t(contactErrors[errors.email])}>
          <Input
            {...field("email")}
            type="email"
            autoComplete="email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Row>
        <Row id="contact-subject" label={t(ui.subject)} error={errors.subject && t(contactErrors[errors.subject])}>
          <Input {...field("subject")} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </Row>
        <Row id="contact-message" label={t(ui.message)} error={errors.message && t(contactErrors[errors.message])}>
          <Textarea {...field("message")} rows={6} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        </Row>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
          <button
            type="submit"
            className="rounded-sm bg-pine px-6 py-3 text-label font-medium text-paper transition-colors hover:bg-pine-deep"
          >
            {t(ui.send)}
          </button>
          <p role="status" className="meta-label">
            {sent ? t(ui.sent) : ""}
          </p>
        </div>
      </form>
    </div>
  );
};

const Row = ({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) => (
  <div>
    <label htmlFor={id} className="meta-label mb-2 block">
      {label}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="mt-1.5 text-label text-destructive">
        {error}
      </p>
    )}
  </div>
);

export default Contact;
