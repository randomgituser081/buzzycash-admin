"use client";

import { useEffect, useState } from "react";
import { qs, useApi } from "@/lib/api";
import { useDebounced, useInitialParam } from "@/lib/hooks";
import type { Page, Transaction } from "@/lib/types";
import { Button, Card, ListState, PageHeader, Pagination, SearchInput, Select } from "@/components/ui";
import { TransactionTable } from "@/components/tables";
import { STATUS_OPTIONS, StatusDialog } from "@/components/status-dialog";
import { NombaCheckButton, canCheckWithNomba } from "@/components/nomba-check";

const LIMIT = 20;

export default function TransactionsPage() {
  const [search, setSearch] = useState(useInitialParam("search"));
  const [category, setCategory] = useState(useInitialParam("category"));
  const [status, setStatus] = useState(useInitialParam("status"));
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const q = useDebounced(search.trim());

  useEffect(() => setPage(1), [q, category, status]);

  const { data, error, loading, reload } = useApi<Page<"transactions", Transaction>>(
    `/admin/histories/transactions${qs({ search: q, category, payment_status: status, page, limit: LIMIT })}`,
  );
  const rows = data?.transactions ?? [];

  return (
    <>
      <PageHeader title="Transactions" subtitle="Every deposit, withdrawal, prize and admin adjustment. Pending card or transfer deposits are re-checked with Nomba every few minutes; use Check with Nomba to do it now." />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Player, phone or reference" />
          <Select
            value={category}
            onChange={setCategory}
            options={[
              { value: "", label: "All types" },
              { value: "deposit", label: "Deposits" },
              { value: "withdrawal", label: "Withdrawals" },
              { value: "prize_money", label: "Prize money" },
              { value: "bonus", label: "Bonuses" },
              { value: "withdraw_reversed", label: "Reversed withdrawals" },
            ]}
          />
          <Select value={status} onChange={setStatus} options={[{ value: "", label: "Any status" }, ...STATUS_OPTIONS]} />
        </div>
        <ListState
          loading={loading}
          error={error}
          empty={!rows.length}
          emptyTitle={q || category || status ? "No transactions match" : "No transactions yet"}
          onRetry={reload}
        >
          <TransactionTable
            rows={rows}
            action={(tx) => (
              <div className="flex flex-wrap justify-end gap-2">
                {canCheckWithNomba(tx) ? <NombaCheckButton tx={tx} onDone={reload} /> : null}
                <Button size="sm" variant="secondary" onClick={() => setEditing(tx)}>
                  Change status
                </Button>
              </div>
            )}
          />
          <Pagination page={page} limit={LIMIT} total={data?.total ?? 0} onPage={setPage} />
        </ListState>
      </Card>
      <StatusDialog tx={editing} onClose={() => setEditing(null)} onDone={reload} />
    </>
  );
}
