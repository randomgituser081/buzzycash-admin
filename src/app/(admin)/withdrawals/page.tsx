"use client";

import { useEffect, useState } from "react";
import { qs, useApi } from "@/lib/api";
import { money, num } from "@/lib/format";
import { useDebounced, useInitialParam } from "@/lib/hooks";
import type { Page, Transaction } from "@/lib/types";
import { Button, Card, ListState, PageHeader, Pagination, SearchInput, Select } from "@/components/ui";
import { TransactionTable } from "@/components/tables";
import { STATUS_OPTIONS, StatusDialog } from "@/components/status-dialog";

const LIMIT = 20;

export default function WithdrawalsPage() {
  const [search, setSearch] = useState(useInitialParam("search"));
  const [status, setStatus] = useState(useInitialParam("status"));
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const q = useDebounced(search.trim());

  useEffect(() => setPage(1), [q, status]);

  // Withdrawals are recorded as transactions of type "withdrawal" (paid out through Nomba).
  const { data, error, loading, reload } = useApi<Page<"transactions", Transaction>>(
    `/admin/histories/transactions${qs({ transaction_type: "withdrawal", search: q, payment_status: status, page, limit: LIMIT })}`,
  );
  const pending = useApi<Page<"transactions", Transaction>>("/admin/histories/transactions?transaction_type=withdrawal&payment_status=pending&limit=1");
  const rows = data?.transactions ?? [];

  return (
    <>
      <PageHeader
        title="Withdrawals"
        subtitle="Players cashing out to their bank. Most complete automatically; check the pending ones."
      />

      {pending.data && pending.data.total > 0 && status !== "pending" ? (
        <button
          type="button"
          onClick={() => setStatus("pending")}
          className="mb-4 rounded-xl border border-warn/40 bg-warn/10 px-4 py-2 text-sm text-warn hover:bg-warn/15"
        >
          {num(pending.data.total)} pending withdrawal{pending.data.total === 1 ? "" : "s"} to check →
        </button>
      ) : null}

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Player, phone or reference" />
          <Select value={status} onChange={setStatus} options={[{ value: "", label: "Any status" }, ...STATUS_OPTIONS]} />
          {rows.length ? (
            <span className="ml-auto text-xs text-muted">
              This page: {money(rows.reduce((sum, r) => sum + Number(r.amount || 0), 0))}
            </span>
          ) : null}
        </div>
        <ListState loading={loading} error={error} empty={!rows.length} emptyTitle={q || status ? "No withdrawals match" : "No withdrawals yet"} onRetry={reload}>
          <TransactionTable
            rows={rows}
            action={(tx) => (
              <Button size="sm" variant={tx.payment_status?.toLowerCase() === "pending" ? "primary" : "secondary"} onClick={() => setEditing(tx)}>
                {tx.payment_status?.toLowerCase() === "pending" ? "Resolve" : "Change status"}
              </Button>
            )}
          />
          <Pagination page={page} limit={LIMIT} total={data?.total ?? 0} onPage={setPage} />
        </ListState>
      </Card>

      <Card className="mt-6 p-5 text-sm text-muted">
        <p className="font-semibold text-ink">How to resolve a pending withdrawal</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Look the reference up in the Nomba dashboard.</li>
          <li>If the money reached the player, mark it Successful.</li>
          <li>If it failed, mark it Failed, then refund the player with Credit on their player page.</li>
        </ol>
      </Card>

      <StatusDialog
        tx={editing}
        onClose={() => setEditing(null)}
        onDone={() => {
          reload();
          pending.reload();
        }}
      />
    </>
  );
}
