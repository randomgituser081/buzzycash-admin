"use client";

import { useEffect, useMemo, useState } from "react";
import { qs, useApi } from "@/lib/api";
import { ago, money, num, pct } from "@/lib/format";
import { GAMES, gameInfo } from "@/lib/games";
import { useDebounced } from "@/lib/hooks";
import type { GameRound, GameSummary, Page } from "@/lib/types";
import { Card, CardHeader, ListState, PageHeader, Pagination, SearchInput, Select, StatCard, cn } from "@/components/ui";
import { RoundsTable } from "@/components/tables";

const LIMIT = 20;

export default function GamesPage() {
  const [days, setDays] = useState("30");
  const [game, setGame] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search.trim());
  useEffect(() => setPage(1), [q, game]);

  const summary = useApi<GameSummary>(`/admin/histories/games/summary?days=${days}`);
  // The API's search matches player name, phone or game category, so a selected game
  // narrows by category; a typed search takes over when present.
  const rounds = useApi<Page<"games", GameRound>>(`/admin/histories/games${qs({ search: q || game, page, limit: LIMIT })}`);

  // Every PluserGames game gets a card, even if nobody played it in the period.
  const cards = useMemo(() => {
    const byGame = new Map((summary.data?.games ?? []).map((g) => [g.game.toLowerCase(), g]));
    return GAMES.map((g) => ({ info: g, stats: byGame.get(g.category.toLowerCase()) }));
  }, [summary.data]);
  const t = summary.data?.totals;

  return (
    <>
      <PageHeader
        title="Games"
        subtitle="All 11 PluserGames games: how much is played, staked and paid back."
        action={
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
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Rounds played" value={t ? num(t.rounds) : "—"} hint={t ? `${num(t.players)} players` : undefined} />
        <StatCard label="Staked" value={t ? money(t.staked) : "—"} />
        <StatCard label="Paid back" value={t ? money(t.paid_out) : "—"} hint={t ? `${pct(t.paid_out, t.staked)} of stakes` : undefined} />
        <StatCard label="Game revenue" tone="gold" value={t ? money(t.staked - t.paid_out) : "—"} hint="Staked minus paid back" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {cards.map(({ info, stats }) => {
          const selected = game === info.category;
          return (
            <button
              key={info.category}
              type="button"
              onClick={() => setGame(selected ? "" : info.category)}
              className={cn(
                "rounded-2xl border bg-surface p-4 text-left transition-colors",
                selected ? "border-gold" : "border-line hover:border-gold/50",
              )}
            >
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={info.image} alt="" className="size-12 rounded-xl bg-surface-2 object-contain p-1" />
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{info.name}</p>
                  <p className="text-xs text-muted">{stats?.last_played ? `Last played ${ago(stats.last_played)}` : "Not played in this period"}</p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <dt className="text-muted">Rounds</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-ink">{num(stats?.rounds ?? 0)}</dd>
                </div>
                <div>
                  <dt className="text-muted">Staked</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-ink">{money(stats?.staked ?? 0)}</dd>
                </div>
                <div>
                  <dt className="text-muted">Return</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-ink">{stats ? pct(stats.paid_out, stats.staked) : "—"}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-muted">
                {stats ? `${num(stats.players)} player${stats.players === 1 ? "" : "s"} · ${pct(stats.wins, stats.rounds)} rounds won` : ""}
              </p>
            </button>
          );
        })}
      </div>

      <Card className="mt-6">
        <CardHeader
          title={game ? `${gameInfo(game).name} rounds` : "All rounds"}
          subtitle="Newest first. Click a game above to filter, or search for a player."
        />
        <div className="border-b border-line px-5 py-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Player or phone" />
        </div>
        <ListState loading={rounds.loading} error={rounds.error} empty={!rounds.data?.games.length} emptyTitle="No rounds found" onRetry={rounds.reload}>
          <RoundsTable rows={rounds.data?.games ?? []} />
          <Pagination page={page} limit={LIMIT} total={rounds.data?.total ?? 0} onPage={setPage} />
        </ListState>
      </Card>
    </>
  );
}
