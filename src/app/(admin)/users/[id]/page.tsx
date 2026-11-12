"use client";

import Link from "next/link";
import { use, useState } from "react";
import { ArrowLeft, BadgeCheck, Ban, Minus, Plus, ShieldCheck } from "lucide-react";
import { api, qs, useApi } from "@/lib/api";
import { ago, dateOnly, dateTime, money, num, titleCase } from "@/lib/format";
import type { CustomerDetail, GameRound, LoginActivity, NotificationItem, ReferralItem, Transaction } from "@/lib/types";
import { Button, Card, CardHeader, ErrorBox, Field, Input, KeyValue, ListState, Pagination, Spinner, StatCard, StatusBadge, Table, Tabs, Td } from "@/components/ui";
import { ConfirmDialog, useToast } from "@/components/overlay";
import { RoundsTable, TransactionTable } from "@/components/tables";

type Tab = "transactions" | "games" | "referrals" | "logins" | "notifications";
const LIMIT = 15;

function TabList({ id, tab }: { id: string; tab: Tab }) {
  const [page, setPage] = useState(1);
  const path = `/admin/customers/${id}/${tab === "logins" ? "login-activities" : tab}${qs({ page, limit: LIMIT })}`;
  const { data, error, loading, reload } = useApi<Record<string, unknown>>(path);
  const key = { transactions: "transactions", games: "games", referrals: "referrals", logins: "activities", notifications: "notifications" }[tab];
  const rows = ((data?.[key] as unknown[]) ?? []) as never[];
  const total = Number(data?.total ?? 0);

  return (
    <ListState loading={loading} error={error} empty={!rows.length} emptyTitle={`No ${tab === "logins" ? "logins" : tab} yet`} onRetry={reload}>
      {tab === "transactions" ? <TransactionTable rows={rows as Transaction[]} showPlayer={false} /> : null}
      {tab === "games" ? <RoundsTable rows={rows as GameRound[]} showPlayer={false} /> : null}
      {tab === "referrals" ? (
        <Table head={["Referred player", "Phone", "Points", "Joined"]}>
          {(rows as ReferralItem[]).map((r) => (
            <tr key={r.id}>
              <Td>
                <Link href={`/users/${r.referred_id}`} className="font-medium hover:text-gold">
                  {r.referred_full_name || "Player"}
                </Link>
              </Td>
              <Td className="text-muted">{r.referred_phone || "—"}</Td>
              <Td className="tabular-nums">{num(r.points)}</Td>
              <Td className="text-muted">{dateOnly(r.created_at)}</Td>
            </tr>
          ))}
        </Table>
      ) : null}
      {tab === "logins" ? (
        <Table head={["When", "Status", "Device", "Location", "IP address"]}>
          {(rows as LoginActivity[]).map((a) => (
            <tr key={a.id}>
              <Td className="whitespace-nowrap">{dateTime(a.created_at)}</Td>
              <Td>
                <StatusBadge status={a.status} />
              </Td>
              <Td className="text-muted">{titleCase(a.device_type)}</Td>
              <Td className="text-muted">{[a.city, a.country].filter(Boolean).join(", ") || "—"}</Td>
              <Td className="font-mono text-xs text-muted">{a.ip_address || "—"}</Td>
            </tr>
          ))}
        </Table>
      ) : null}
      {tab === "notifications" ? (
        <Table head={["Notification", "Amount", "Status", "Sent"]}>
          {(rows as NotificationItem[]).map((n) => (
            <tr key={n.id}>
              <Td>
                <p className="font-medium">{n.title}</p>
                <p className="max-w-md truncate text-xs text-muted">{n.message}</p>
              </Td>
              <Td className="tabular-nums">{n.amount ? money(n.amount) : "—"}</Td>
              <Td>
                <StatusBadge status={n.status} />
              </Td>
              <Td className="whitespace-nowrap text-muted">{ago(n.created_at)}</Td>
            </tr>
          ))}
        </Table>
      ) : null}
      <Pagination page={page} limit={LIMIT} total={total} onPage={setPage} />
    </ListState>
  );
}

type Action = null | "credit" | "debit" | "ban" | "unban";

export default function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const toast = useToast();
  const { data: p, error, loading, reload } = useApi<CustomerDetail>(`/admin/customers/${id}`);
  const [tab, setTab] = useState<Tab>("transactions");
  const [tabKey, setTabKey] = useState(0);
  const [action, setAction] = useState<Action>(null);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading && !p) return <Spinner />;
  if (error && !p) return <ErrorBox message={error} onRetry={reload} />;
  if (!p) return null;

  const wallet = p.wallet_balance;
  const balance = wallet?.["wallet Balance"];
  const close = () => {
    setAction(null);
    setAmount("");
    setReason("");
  };

  const run = async () => {
    if (!action) return;
    const value = Math.round(Number(amount));
    if ((action === "credit" || action === "debit") && (!Number.isFinite(value) || value < 1)) {
      toast("error", "Enter an amount of at least ₦1.");
      return;
    }
    if ((action === "credit" || action === "debit") && !reason.trim()) {
      toast("error", "Add a reason. It is saved in the audit log.");
      return;
    }
    setBusy(true);
    try {
      const body = action === "credit" || action === "debit" ? { amount: value, currency: "ngn", reason: reason.trim() } : undefined;
      const res = await api<{ message?: string }>(`/admin/customers/${id}/${action}`, { method: "POST", body });
      toast("success", res?.message || "Done.");
      close();
      reload();
      setTabKey((k) => k + 1);
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const status = p.is_banned ? "banned" : p.is_active ? "active" : "inactive";

  return (
    <>
      <Link href="/users" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Players
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-full bg-gold/15 text-xl font-bold text-gold">
            {(p.full_name || "?").trim().charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              {p.full_name || "Unnamed player"}
              {p.is_verified ? <BadgeCheck className="size-5 text-gold" aria-label="Verified" /> : null}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
              <StatusBadge status={status} />
              <span>Joined {dateOnly(p.created_at)}</span>
              <span>· Last login {ago(p.last_login) || "never"}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setAction("credit")}>
            <Plus className="size-4" /> Credit
          </Button>
          <Button variant="secondary" onClick={() => setAction("debit")}>
            <Minus className="size-4" /> Debit
          </Button>
          {p.is_banned ? (
            <Button variant="secondary" onClick={() => setAction("unban")}>
              <ShieldCheck className="size-4" /> Unban
            </Button>
          ) : (
            <Button variant="danger" onClick={() => setAction("ban")}>
              <Ban className="size-4" /> Ban
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Wallet balance" tone="gold" value={balance !== undefined ? money(balance) : "—"} hint={wallet ? undefined : "Could not load from the wallet service"} />
        <StatCard label="Winnings balance" value={wallet?.balances ? money(wallet.balances.winning_balance) : "—"} hint={wallet?.balances ? `Bonus ${money(wallet.balances.bonus_balance)}` : undefined} />
        <StatCard label="Total deposited" tone="good" value={money(p.deposits_total)} />
        <StatCard label="Total paid out" value={money(p.payouts_total)} hint={`${num(p.transaction_count)} transactions`} />
      </div>

      <Card className="mt-6">
        <CardHeader title="Profile" />
        <div className="p-5">
          <KeyValue
            items={[
              { label: "Phone", value: p.phone_number ? `+${p.phone_number.replace(/^\+/, "")}` : "—" },
              { label: "Email", value: p.email ? `${p.email}${p.is_email_verified ? " · verified" : ""}` : "—" },
              { label: "Gender", value: titleCase(p.gender) },
              { label: "Date of birth", value: p.date_of_birth || "—" },
              { label: "Country", value: p.country_of_residence || "—" },
              { label: "Referral code", value: p.referral_code ? <span className="font-mono">{p.referral_code}</span> : "—" },
              { label: "Account verified", value: p.is_verified ? "Yes" : "No" },
              { label: "KYC verified", value: p.is_kyc_verified ? "Yes" : "No" },
            ]}
          />
        </div>
      </Card>

      <Card className="mt-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "transactions", label: "Transactions" },
            { value: "games", label: "Games played" },
            { value: "referrals", label: "Referrals" },
            { value: "logins", label: "Logins" },
            { value: "notifications", label: "Notifications" },
          ]}
        />
        <TabList key={`${tab}-${tabKey}`} id={id} tab={tab} />
      </Card>

      <ConfirmDialog
        open={action === "credit" || action === "debit"}
        title={action === "credit" ? "Credit wallet" : "Debit wallet"}
        message={
          <>
            {action === "credit" ? "Adds money to " : "Takes money from "}
            <span className="font-semibold text-ink">{p.full_name || "this player"}</span>&rsquo;s wallet. It is recorded as an admin transaction and in the audit log under your name.
          </>
        }
        confirmLabel={action === "credit" ? "Credit wallet" : "Debit wallet"}
        danger={action === "debit"}
        busy={busy}
        onConfirm={run}
        onClose={close}
      >
        <Field label="Amount (₦)">
          <Input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))} placeholder="10000" autoFocus />
        </Field>
        <Field label="Reason" hint="Required. For example: QA test funds, refund for failed withdrawal.">
          <Input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} />
        </Field>
      </ConfirmDialog>

      <ConfirmDialog
        open={action === "ban" || action === "unban"}
        title={action === "ban" ? "Ban player" : "Unban player"}
        message={
          action === "ban"
            ? "The player cannot log in until you unban them. Their wallet is left as it is. This is recorded in the audit log."
            : "The player can log in and play again."
        }
        confirmLabel={action === "ban" ? "Ban player" : "Unban player"}
        danger={action === "ban"}
        busy={busy}
        onConfirm={run}
        onClose={close}
      />
    </>
  );
}
