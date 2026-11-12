"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";
import { qs, useApi } from "@/lib/api";
import { ago, dateOnly } from "@/lib/format";
import { useDebounced, useInitialParam } from "@/lib/hooks";
import type { CustomerList } from "@/lib/types";
import { Card, ListState, PageHeader, Pagination, SearchInput, Select, StatusBadge, Table, Td } from "@/components/ui";

const LIMIT = 20;

export default function PlayersPage() {
  const [search, setSearch] = useState(useInitialParam("search"));
  const [status, setStatus] = useState(useInitialParam("status"));
  const [page, setPage] = useState(1);
  const q = useDebounced(search.trim());

  useEffect(() => setPage(1), [q, status]);

  const { data, error, loading, reload } = useApi<CustomerList>(`/admin/customers/${qs({ search: q, status, page, limit: LIMIT })}`);
  const players = data?.customers ?? [];

  return (
    <>
      <PageHeader title="Players" subtitle={data ? `${data.total} player${data.total === 1 ? "" : "s"}` : "Everyone registered on PluserGames."} />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Name, email or phone" />
          <Select
            value={status}
            onChange={setStatus}
            options={[
              { value: "", label: "All players" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
              { value: "banned", label: "Banned" },
            ]}
          />
        </div>
        <ListState
          loading={loading}
          error={error}
          empty={!players.length}
          emptyTitle={q || status ? "No players match" : "No players yet"}
          emptyHint={q || status ? "Try a different search or filter." : undefined}
          onRetry={reload}
        >
          <Table head={["Player", "Contact", "Joined", "Last login", "Status"]}>
            {players.map((p) => (
              <tr key={p.id} className="hover:bg-surface-2/60">
                <Td>
                  <Link href={`/users/${p.id}`} className="group block">
                    <span className="flex items-center gap-1.5 font-medium text-ink group-hover:text-gold">
                      {p.full_name || "Unnamed player"}
                      {p.is_verified ? <BadgeCheck className="size-4 text-gold" aria-label="Verified" /> : null}
                    </span>
                    <span className="text-xs text-muted">{p.country_of_residence || "—"}</span>
                  </Link>
                </Td>
                <Td>
                  <p className="tabular-nums">{p.phone_number ? `+${p.phone_number.replace(/^\+/, "")}` : "—"}</p>
                  <p className="text-xs text-muted">{p.email || "—"}</p>
                </Td>
                <Td className="text-muted">{dateOnly(p.created_at)}</Td>
                <Td className="text-muted">{ago(p.last_login) || "—"}</Td>
                <Td>
                  <StatusBadge status={p.is_banned ? "banned" : p.is_active ? "active" : "inactive"} />
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination page={page} limit={LIMIT} total={data?.total ?? 0} onPage={setPage} />
        </ListState>
      </Card>
    </>
  );
}
