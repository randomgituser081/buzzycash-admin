"use client";

import { useEffect, useState } from "react";
import { qs, useApi } from "@/lib/api";
import { money, num } from "@/lib/format";
import { useDebounced } from "@/lib/hooks";
import type { GameRound, Page, Transaction } from "@/lib/types";
import { Card, CardHeader, ListState, PageHeader, Pagination, SearchInput, Select, StatCard, Tabs } from "@/components/ui";
import { RoundsTable, TransactionTable } from "@/components/tables";

const LIMIT = 20;
type GameWins = { games: GameRound[]; total: number; total_paid: number; page: number; limit: number; days: number };

function GameWinsTab() {
  const [search, setSearch] = useState("");
  const [days, setDays] = useState("30");
  const [page, setPage] = useState(1);
  const q = useDebounced(search.trim());
  useEffect(() => setPage(1), [q, days]);
  const { data, error, loading, reload } = useApi<GameWins>(`/admin/histories/games/wins${qs({ search: q, days, page, limit: LIMIT })}`);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        <StatCard label="Paid to winners" tone="gold" value={data ? money(data.total_paid) : "—"} hint={`Last ${days} days`} />
        <StatCard label="Winning rounds" value={data ? num(data.total) : "—"} hint={q ? `Matching “${q}”` : "All games"} />
      </div>
      <div className="flex flex-wrap items-center gap-3 border-y border-line px-5 py-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Player, phone or game" />
        <Select
          value={days}
          onChange={setDays}
          options={[
            { value: "1", label: "Today" },
            { value: "7", label: "Last 7 days" },
            { value: "30", label: "Last 30 days" },
            { value: "90", label: "Last 90 days" },
            { value: "365", label: "Last year" },
          ]}
        />
      </div>
      <ListState loading={loading} error={error} empty={!data?.games.length} emptyTitle="No winning rounds in this period" onRetry={reload}>
        <RoundsTable rows={data?.games ?? []} />
        <Pagination page={page} limit={LIMIT} total={data?.total ?? 0} onPage={setPage} />
      </ListState>
    </>
  );
}

function PrizeMoneyTab() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<Page<"transactions", Transaction>>(
    `/admin/histories/transactions${qs({ category: "prize_money", page, limit: LIMIT })}`,
  );
  return (
    <ListState
      loading={loading}
      error={error}
      empty={!data?.transactions.length}
      emptyTitle="No prize money transactions"
      emptyHint="Prize money is recorded for draw prizes. Virtual game wins appear under Game wins."
      onRetry={reload}
    >
      <TransactionTable rows={data?.transactions ?? []} />
      <Pagination page={page} limit={LIMIT} total={data?.total ?? 0} onPage={setPage} />
    </ListState>
  );
}

export default function PayoutsPage() {
  const [tab, setTab] = useState<"games" | "prizes">("games");
  return (
    <>
      <PageHeader title="Winning payouts" subtitle="What players have won. Game wins are paid straight into the winner’s wallet." />
      <Card>
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "games", label: "Game wins" },
            { value: "prizes", label: "Prize money" },
          ]}
        />
        {tab === "games" ? <GameWinsTab /> : <PrizeMoneyTab />}
      </Card>
      <Card className="mt-6">
        <CardHeader title="Where withdrawals are" subtitle="Players moving winnings to their bank are listed under Withdrawals." />
      </Card>
    </>
  );
}
