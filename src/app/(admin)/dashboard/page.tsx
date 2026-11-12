"use client";

import Link from "next/link";
import { ArrowDownToLine, ArrowUpFromLine, Gamepad2, Trophy, Users } from "lucide-react";
import { useApi } from "@/lib/api";
import { ago, money, num, pct, titleCase } from "@/lib/format";
import type { DashboardStats, GameSummary, Page, Transaction } from "@/lib/types";
import { Card, CardHeader, ErrorBox, ListState, PageHeader, StatCard, StatusBadge, Table, Td } from "@/components/ui";
import { GameBadge } from "@/components/game-badge";

export default function DashboardPage() {
  const stats = useApi<DashboardStats>("/admin/dashboard/stats");
  const games = useApi<GameSummary>("/admin/histories/games/summary?days=30");
  const recent = useApi<Page<"transactions", Transaction>>("/admin/histories/transactions?limit=8");
  const s = stats.data;
  const t = games.data?.totals;
  const houseEdge = t ? t.staked - t.paid_out : 0;

  return (
    <>
      <PageHeader title="Dashboard" subtitle="PluserGames at a glance." />

      {stats.error ? <ErrorBox message={stats.error} onRetry={stats.reload} /> : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Players"
          icon={<Users className="size-4" />}
          value={s ? num(s.total_users) : "—"}
          hint={s ? `${num(s.new_users_7d)} new this week · ${num(s.banned_users)} banned` : undefined}
        />
        <StatCard
          label="Deposits"
          tone="good"
          icon={<ArrowDownToLine className="size-4" />}
          value={s ? money(s.total_deposits) : "—"}
          hint={s ? `${num(s.deposit_count)} paid · ${num(s.pending_payments)} pending` : undefined}
        />
        <StatCard
          label="Withdrawals"
          tone="warn"
          icon={<ArrowUpFromLine className="size-4" />}
          value={s ? money(s.total_withdrawal) : "—"}
          hint={s ? `${num(s.withdrawal_count)} paid · ${num(s.pending_withdrawals)} pending` : undefined}
        />
        <StatCard
          label="Game revenue (30 days)"
          tone="gold"
          icon={<Gamepad2 className="size-4" />}
          value={t ? money(houseEdge) : "—"}
          hint={t ? `${money(t.staked)} staked · ${money(t.paid_out)} paid back` : undefined}
        />
      </div>

      {s && (s.pending_withdrawals > 0 || s.pending_payments > 0) ? (
        <div className="mt-4 flex flex-wrap gap-3">
          {s.pending_withdrawals > 0 ? (
            <Link href="/withdrawals?status=pending" className="rounded-xl border border-warn/40 bg-warn/10 px-4 py-2 text-sm text-warn hover:bg-warn/15">
              {num(s.pending_withdrawals)} withdrawal{s.pending_withdrawals === 1 ? "" : "s"} need checking →
            </Link>
          ) : null}
          {s.pending_payments > 0 ? (
            <Link href="/transactions?category=deposit&status=pending" className="rounded-xl border border-line bg-surface-2 px-4 py-2 text-sm text-muted hover:text-ink">
              {num(s.pending_payments)} deposit{s.pending_payments === 1 ? "" : "s"} still pending →
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader
            title="Games, last 30 days"
            subtitle={t ? `${num(t.rounds)} rounds by ${num(t.players)} players · ${pct(t.paid_out, t.staked)} paid back` : undefined}
            action={
              <Link href="/games" className="text-xs font-semibold text-gold hover:underline">
                All game activity
              </Link>
            }
          />
          <ListState loading={games.loading} error={games.error} empty={!games.data?.games.length} emptyTitle="No games played in the last 30 days" onRetry={games.reload}>
            <Table head={["Game", "Rounds", "Staked", "Paid back", "Return"]}>
              {games.data?.games.slice(0, 11).map((g) => (
                <tr key={g.game}>
                  <Td>
                    <GameBadge category={g.game} />
                  </Td>
                  <Td className="tabular-nums">{num(g.rounds)}</Td>
                  <Td className="tabular-nums">{money(g.staked)}</Td>
                  <Td className="tabular-nums">{money(g.paid_out)}</Td>
                  <Td className="tabular-nums text-muted">{pct(g.paid_out, g.staked)}</Td>
                </tr>
              ))}
            </Table>
          </ListState>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            title="Latest transactions"
            action={
              <Link href="/transactions" className="text-xs font-semibold text-gold hover:underline">
                View all
              </Link>
            }
          />
          <ListState loading={recent.loading} error={recent.error} empty={!recent.data?.transactions.length} emptyTitle="No transactions yet" onRetry={recent.reload}>
            <ul className="divide-y divide-line">
              {recent.data?.transactions.map((tx) => (
                <li key={tx.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{tx.user_full_name || tx.customer_email || "Player"}</p>
                    <p className="text-xs text-muted">
                      {titleCase(tx.category || tx.transaction_type)} · {ago(tx.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">{money(tx.amount)}</p>
                    <StatusBadge status={tx.payment_status} />
                  </div>
                </li>
              ))}
            </ul>
          </ListState>
        </Card>
      </div>

      {s ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Winning payouts" icon={<Trophy className="size-4" />} value={money(s.total_payout)} hint="Prize money paid to players" />
          <StatCard label="Bonuses paid" value={money(s.paid_bonus)} hint="Welcome and referral bonuses" />
          <StatCard label="Verified players" value={num(s.verified_users)} hint={`${pct(s.verified_users, s.total_users)} of all players`} />
        </div>
      ) : null}
    </>
  );
}
