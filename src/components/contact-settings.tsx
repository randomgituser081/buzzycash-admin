"use client";

import { useEffect, useState } from "react";
import { api, useApi } from "@/lib/api";
import { Button, Card, CardHeader, Field, Input } from "@/components/ui";
import { useToast } from "@/components/overlay";

type Contact = {
  supportPhone: string;
  supportEmail: string;
  whatsapp: string;
  tutorialVideoUrl: string;
  social: { facebook: string; instagram: string; x: string; tiktok: string; youtube: string; telegram: string; linkedin: string };
};

const EMPTY: Contact = {
  supportPhone: "",
  supportEmail: "",
  whatsapp: "",
  tutorialVideoUrl: "",
  social: { facebook: "", instagram: "", x: "", tiktok: "", youtube: "", telegram: "", linkedin: "" },
};

const SOCIALS: { key: keyof Contact["social"]; label: string; placeholder: string }[] = [
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourhandle" },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/yourhandle" },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@yourhandle" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { key: "telegram", label: "Telegram", placeholder: "https://t.me/yourchannel" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/yourcompany" },
];

/** Support phone, email and social links shown in the app's Help and Support screen. */
export function ContactSettings() {
  const toast = useToast();
  const { data, error, loading } = useApi<Contact>("/admin/settings/contact");
  const [form, setForm] = useState<Contact>(EMPTY);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) setForm({ ...EMPTY, ...data, social: { ...EMPTY.social, ...(data.social ?? {}) } });
  }, [data]);

  const set = (key: keyof Omit<Contact, "social">) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const setSocial = (key: keyof Contact["social"]) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, social: { ...f.social, [key]: e.target.value } }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api<{ message?: string }>("/admin/settings/contact", { method: "PUT", body: form });
      toast("success", res?.message || "Contact details saved.");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not save the contact details.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="xl:col-span-2">
      <CardHeader
        title="Contact & social links"
        subtitle="Shown to players under Help and Support in the app. Leave a field empty to hide it. Changes show in the app within a few minutes, no new app build needed."
      />
      {error ? <p className="px-5 pt-4 text-sm text-bad">{error}</p> : null}
      <form onSubmit={save} className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
        <Field label="Support phone" hint="International format, e.g. +2348012345678">
          <Input type="tel" value={form.supportPhone} onChange={set("supportPhone")} disabled={loading} />
        </Field>
        <Field label="WhatsApp number" hint="Opens a WhatsApp chat. International format.">
          <Input type="tel" value={form.whatsapp} onChange={set("whatsapp")} disabled={loading} />
        </Field>
        <Field label="Support email">
          <Input type="email" value={form.supportEmail} onChange={set("supportEmail")} disabled={loading} />
        </Field>
        <Field label="Tutorial video link" hint="Shown at the top of Helpful Tips.">
          <Input type="url" value={form.tutorialVideoUrl} onChange={set("tutorialVideoUrl")} placeholder="https://youtube.com/watch?v=…" disabled={loading} />
        </Field>
        {SOCIALS.map((s) => (
          <Field key={s.key} label={s.label}>
            <Input type="url" value={form.social[s.key]} onChange={setSocial(s.key)} placeholder={s.placeholder} disabled={loading} />
          </Field>
        ))}
        <div className="flex justify-end md:col-span-2">
          <Button type="submit" loading={busy} disabled={loading}>
            Save contact details
          </Button>
        </div>
      </form>
    </Card>
  );
}
