"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, useApi } from "@/lib/api";
import { money, num } from "@/lib/format";
import type { ReferralLevel, ReferralSettings, ReferralStatistics, WelcomeBonus } from "@/lib/types";
import { Button, Card, CardHeader, Field, Input, ListState, PageHeader, Select, StatCard, StatusBadge, Table, Td } from "@/components/ui";
import { ConfirmDialog, Modal, useToast } from "@/components/overlay";

const toInt = (v: string) => Math.max(0, Math.round(Number(v) || 0));

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[var(--color-gold)]" />
      {label}
    </label>
  );
}

function SettingsCard() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi<ReferralSettings | null>("/admin/referrals/settings");
  const [form, setForm] = useState({ points: "", minPoints: "", expiry: "", max: "", active: true });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data)
      setForm({
        points: String(data.points_per_referral),
        minPoints: String(data.min_withdrawal_points),
        expiry: String(data.points_expiry_days),
        max: String(data.max_referrals_per_user),
        active: data.is_active,
      });
  }, [data]);

  const save = async () => {
    if (!data?.id) {
      toast("error", "Referral settings have not been set up on the server yet.");
      return;
    }
    if (!toInt(form.points) || !toInt(form.minPoints) || !toInt(form.expiry)) {
      toast("error", "Points per referral, minimum points and expiry must all be above 0.");
      return;
    }
    setBusy(true);
    try {
      await api(`/admin/referrals/settings/${data.id}`, {
        method: "PUT",
        body: {
          points_per_referral: toInt(form.points),
          min_withdrawal_points: toInt(form.minPoints),
          points_expiry_days: toInt(form.expiry),
          max_referrals_per_user: toInt(form.max),
          is_active: form.active,
        },
      });
      toast("success", "Referral settings saved.");
      reload();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Referral rules" subtitle="Points a player earns for each friend who joins." />
      <ListState loading={loading} error={error} empty={!data} emptyTitle="Referral settings are not set up yet" emptyHint="Nothing to edit until a developer adds the first settings row." onRetry={reload}>
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <Field label="Points per referral">
            <Input inputMode="numeric" value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} />
          </Field>
          <Field label="Points needed to withdraw">
            <Input inputMode="numeric" value={form.minPoints} onChange={(e) => setForm({ ...form, minPoints: e.target.value })} />
          </Field>
          <Field label="Points expire after (days)">
            <Input inputMode="numeric" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
          </Field>
          <Field label="Max referrals per player" hint="0 means no limit.">
            <Input inputMode="numeric" value={form.max} onChange={(e) => setForm({ ...form, max: e.target.value })} />
          </Field>
          <Toggle checked={form.active} onChange={(v) => setForm({ ...form, active: v })} label="Referral programme is on" />
          <div className="flex justify-end sm:col-span-2">
            <Button onClick={save} loading={busy}>
              Save rules
            </Button>
          </div>
        </div>
      </ListState>
    </Card>
  );
}

function WelcomeBonusCard() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi<WelcomeBonus | null>("/admin/referrals/welcome-bonus");
  const [form, setForm] = useState({ amount: "", type: "fixed", minDeposit: "", expiry: "", active: true });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data)
      setForm({
        amount: String(data.bonus_amount),
        type: data.bonus_type || "fixed",
        minDeposit: String(data.min_deposit),
        expiry: String(data.expires_after_days),
        active: data.is_active,
      });
  }, [data]);

  const save = async () => {
    if (!data?.id) {
      toast("error", "The welcome bonus has not been set up on the server yet.");
      return;
    }
    if (!toInt(form.amount)) {
      toast("error", "Enter a bonus amount above 0.");
      return;
    }
    setBusy(true);
    try {
      await api(`/admin/referrals/welcome-bonus/${data.id}`, {
        method: "PUT",
        body: {
          bonus_amount: toInt(form.amount),
          bonus_type: form.type,
          min_deposit: toInt(form.minDeposit),
          expires_after_days: toInt(form.expiry),
          is_active: form.active,
        },
      });
      toast("success", "Welcome bonus saved.");
      reload();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Welcome bonus" subtitle="What new players get when they join." />
      <ListState loading={loading} error={error} empty={!data} emptyTitle="The welcome bonus is not set up yet" emptyHint="Nothing to edit until a developer adds the first bonus row." onRetry={reload}>
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <Field label={form.type === "percentage" ? "Bonus (%)" : "Bonus amount (₦)"}>
            <Input inputMode="numeric" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </Field>
          <Field label="Bonus type">
            <Select
              value={form.type}
              onChange={(v) => setForm({ ...form, type: v })}
              options={[
                { value: "fixed", label: "Fixed amount" },
                { value: "percentage", label: "Percentage of first deposit" },
              ]}
              className="w-full"
            />
          </Field>
          <Field label="Minimum first deposit (₦)">
            <Input inputMode="numeric" value={form.minDeposit} onChange={(e) => setForm({ ...form, minDeposit: e.target.value })} />
          </Field>
          <Field label="Expires after (days)" hint="0 means it does not expire.">
            <Input inputMode="numeric" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
          </Field>
          <Toggle checked={form.active} onChange={(v) => setForm({ ...form, active: v })} label="Welcome bonus is on" />
          <div className="flex justify-end sm:col-span-2">
            <Button onClick={save} loading={busy}>
              Save bonus
            </Button>
          </div>
        </div>
      </ListState>
    </Card>
  );
}

type LevelForm = { id?: string; name: string; min: string; max: string; pct: string; amount: string; active: boolean };
const emptyLevel: LevelForm = { name: "", min: "", max: "", pct: "", amount: "", active: true };

function LevelsCard() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi<ReferralLevel[]>("/admin/referrals/levels");
  const [editing, setEditing] = useState<LevelForm | null>(null);
  const [deleting, setDeleting] = useState<ReferralLevel | null>(null);
  const [busy, setBusy] = useState(false);
  const levels = Array.isArray(data) ? data : [];

  const save = async () => {
    if (!editing) return;
    if (!editing.name.trim() || !toInt(editing.min) || !toInt(editing.max)) {
      toast("error", "A level needs a name and a referral range (min and max above 0).");
      return;
    }
    if (toInt(editing.max) < toInt(editing.min)) {
      toast("error", "Max referrals must be at least the min.");
      return;
    }
    setBusy(true);
    try {
      const body = {
        level_name: editing.name.trim(),
        min_referrals: toInt(editing.min),
        max_referrals: toInt(editing.max),
        bonus_percentage: toInt(editing.pct),
        bonus_amount: toInt(editing.amount),
        is_active: editing.active,
      };
      await api(editing.id ? `/admin/referrals/levels/${editing.id}` : "/admin/referrals/levels", { method: editing.id ? "PUT" : "POST", body });
      toast("success", editing.id ? "Level updated." : "Level added.");
      setEditing(null);
      reload();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`/admin/referrals/levels/${deleting.id}`, { method: "DELETE" });
      toast("success", "Level deleted.");
      setDeleting(null);
      reload();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not delete.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Referral levels"
        subtitle="Extra rewards as a player refers more friends."
        action={
          <Button size="sm" onClick={() => setEditing({ ...emptyLevel })}>
            <Plus className="size-4" /> Add level
          </Button>
        }
      />
      <ListState loading={loading} error={error} empty={!levels.length} emptyTitle="No levels yet" onRetry={reload}>
        <Table head={["Level", "Referrals", "Bonus", "Status", ""]}>
          {levels.map((l) => (
            <tr key={l.id}>
              <Td className="font-medium">{l.level_name}</Td>
              <Td className="tabular-nums">
                {num(l.min_referrals)}–{num(l.max_referrals)}
              </Td>
              <Td className="tabular-nums">{[l.bonus_amount ? money(l.bonus_amount) : "", l.bonus_percentage ? `${l.bonus_percentage}%` : ""].filter(Boolean).join(" + ") || "—"}</Td>
              <Td>
                <StatusBadge status={l.is_active ? "active" : "inactive"} />
              </Td>
              <Td className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Edit ${l.level_name}`}
                    onClick={() =>
                      setEditing({
                        id: l.id,
                        name: l.level_name,
                        min: String(l.min_referrals),
                        max: String(l.max_referrals),
                        pct: String(l.bonus_percentage),
                        amount: String(l.bonus_amount),
                        active: l.is_active,
                      })
                    }
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button size="sm" variant="ghost" aria-label={`Delete ${l.level_name}`} onClick={() => setDeleting(l)}>
                    <Trash2 className="size-4 text-bad" />
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </Table>
      </ListState>

      <Modal
        open={Boolean(editing)}
        title={editing?.id ? "Edit level" : "Add level"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={save} loading={busy}>
              Save level
            </Button>
          </>
        }
      >
        {editing ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Field label="Level name">
                <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Gold" />
              </Field>
            </div>
            <Field label="Min referrals">
              <Input inputMode="numeric" value={editing.min} onChange={(e) => setEditing({ ...editing, min: e.target.value })} />
            </Field>
            <Field label="Max referrals">
              <Input inputMode="numeric" value={editing.max} onChange={(e) => setEditing({ ...editing, max: e.target.value })} />
            </Field>
            <Field label="Bonus amount (₦)">
              <Input inputMode="numeric" value={editing.amount} onChange={(e) => setEditing({ ...editing, amount: e.target.value })} />
            </Field>
            <Field label="Bonus (%)">
              <Input inputMode="numeric" value={editing.pct} onChange={(e) => setEditing({ ...editing, pct: e.target.value })} />
            </Field>
            <div className="col-span-2">
              <Toggle checked={editing.active} onChange={(v) => setEditing({ ...editing, active: v })} label="Level is active" />
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete level"
        message={`Delete the “${deleting?.level_name}” level? Players already rewarded keep what they earned.`}
        confirmLabel="Delete level"
        danger
        busy={busy}
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </Card>
  );
}

export default function ReferralsPage() {
  const stats = useApi<ReferralStatistics>("/admin/referrals/statistics");
  const s = stats.data?.stats;
  return (
    <>
      <PageHeader title="Referrals & bonus" subtitle="Referral rewards, levels and the welcome bonus." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Referrals" value={s ? num(s.total_referrals) : "—"} />
        <StatCard label="Players referring" value={s ? num(s.active_referrers) : "—"} />
        <StatCard label="Rewards given" tone="gold" value={s ? num(Number(s.total_rewards_paid ?? 0)) : "—"} hint="Referral points" />
      </div>

      <Card className="mt-6">
        <CardHeader title="Top referrers" />
        <ListState loading={stats.loading} error={stats.error} empty={!stats.data?.top_referrers?.length} emptyTitle="No referrals yet" onRetry={stats.reload}>
          <Table head={["Player", "Contact", "Referrals", "Rewards"]}>
            {stats.data?.top_referrers?.map((r) => (
              <tr key={r.id}>
                <Td>
                  <Link href={`/users/${r.id}`} className="font-medium hover:text-gold">
                    {r.full_name || "Player"}
                  </Link>
                </Td>
                <Td className="text-muted">{r.phone_number || r.email}</Td>
                <Td className="tabular-nums">{num(r.referral_count)}</Td>
                <Td className="tabular-nums">{num(Number(r.total_rewards ?? 0))}</Td>
              </tr>
            ))}
          </Table>
        </ListState>
      </Card>

      <div className="mt-6 rounded-2xl border border-warn/40 bg-warn/10 px-5 py-4 text-sm text-warn">
        <p className="font-semibold">These settings are not live yet</p>
        <p className="mt-1 text-warn/90">
          The referral rules, levels and welcome bonus below are saved on the server, but the PluserGames app does not read them yet.
          Changing them has no effect on players until a developer connects them to signups and deposits.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SettingsCard />
        <WelcomeBonusCard />
      </div>
      <div className="mt-6">
        <LevelsCard />
      </div>
    </>
  );
}
