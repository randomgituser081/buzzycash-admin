"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, Card, CardHeader, Field, Input, PageHeader } from "@/components/ui";
import { useToast } from "@/components/overlay";
import { ContactSettings } from "@/components/contact-settings";
import { RtpSettings } from "@/components/rtp-settings";

function ChangePassword() {
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next.length < 10) return toast("error", "Use at least 10 characters for the new password.");
    if (next !== confirm) return toast("error", "The new passwords do not match.");
    setBusy(true);
    try {
      await api("/admin/change-password", { method: "POST", body: { currentPassword: current, new_password: next } });
      toast("success", "Password changed.");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not change the password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Change your password" />
      <form onSubmit={save} className="space-y-4 p-5">
        <Field label="Current password">
          <Input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </Field>
        <Field label="New password" hint="At least 10 characters.">
          <Input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        </Field>
        <Field label="Confirm new password">
          <Input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        <div className="flex justify-end">
          <Button type="submit" loading={busy}>
            Change password
          </Button>
        </div>
      </form>
    </Card>
  );
}

function makePassword() {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint32Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

function AddAdmin() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [isSuper, setIsSuper] = useState(false);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const addr = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) return toast("error", "Enter a valid email address.");
    const password = makePassword();
    setBusy(true);
    try {
      await api("/admin/create", { method: "POST", body: { email: addr, password, isSuper } });
      setCreated({ email: addr, password });
      setEmail("");
      setIsSuper(false);
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not add the admin.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Add an admin" subtitle="Super admins only. A strong password is generated for them." />
      <form onSubmit={add} className="space-y-4 p-5">
        <Field label="Their email">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@company.com" />
        </Field>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={isSuper} onChange={(e) => setIsSuper(e.target.checked)} className="size-4 accent-[var(--color-gold)]" />
          Make them a super admin (can add other admins)
        </label>
        <div className="flex justify-end">
          <Button type="submit" loading={busy}>
            Add admin
          </Button>
        </div>
        {created ? (
          <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm">
            <p className="font-semibold text-ink">Admin added. Share these details privately, once:</p>
            <p className="mt-2">
              Email: <span className="font-mono">{created.email}</span>
            </p>
            <p>
              Password: <span className="select-all font-mono">{created.password}</span>
            </p>
            <p className="mt-2 text-xs text-muted">This password is not shown again. They should change it after their first login.</p>
          </div>
        ) : null}
      </form>
    </Card>
  );
}

export default function SettingsPage() {
  const { admin } = useAuth();
  return (
    <>
      <PageHeader title="Settings" subtitle={admin ? `Signed in as ${admin.email}` : undefined} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ContactSettings />
        <ChangePassword />
        {admin?.isSuper ? <AddAdmin /> : null}
      </div>
    </>
  );
}
