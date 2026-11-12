"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { qs, useApi } from "@/lib/api";
import { ago, dateTime, money, titleCase } from "@/lib/format";
import { useDebounced } from "@/lib/hooks";
import type { LoginActivity, NotificationItem, Page } from "@/lib/types";
import { Card, ListState, PageHeader, Pagination, SearchInput, StatusBadge, Table, Tabs, Td } from "@/components/ui";

const LIMIT = 25;
type Tab = "logins" | "notifications";

export default function ActivityPage() {
  const [tab, setTab] = useState<Tab>("logins");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search.trim());
  useEffect(() => setPage(1), [q, tab]);

  const path =
    tab === "logins"
      ? `/admin/histories/login-activities${qs({ search: q, page, limit: LIMIT })}`
      : `/admin/histories/notifications${qs({ search: q, page, limit: LIMIT })}`;
  const { data, error, loading, reload } = useApi<Page<"activities", LoginActivity> & Page<"notifications", NotificationItem>>(path);
  const logins = data?.activities ?? [];
  const notes = data?.notifications ?? [];
  const empty = tab === "logins" ? !logins.length : !notes.length;

  return (
    <>
      <PageHeader title="Activity log" subtitle="Player logins and the notifications PluserGames has sent." />
      <Card>
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "logins", label: "Player logins" },
            { value: "notifications", label: "Notifications sent" },
          ]}
        />
        <div className="border-b border-line px-5 py-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Player name or phone" />
        </div>
        <ListState loading={loading} error={error} empty={empty} emptyTitle={tab === "logins" ? "No logins recorded" : "No notifications sent"} onRetry={reload}>
          {tab === "logins" ? (
            <Table head={["Player", "When", "Status", "Device", "Location", "IP address"]}>
              {logins.map((a) => (
                <tr key={a.id}>
                  <Td>
                    {a.user_id ? (
                      <Link href={`/users/${a.user_id}`} className="font-medium hover:text-gold">
                        {a.user_full_name || "Player"}
                      </Link>
                    ) : (
                      a.user_full_name || "Player"
                    )}
                    <p className="text-xs text-muted">{a.user_phone}</p>
                  </Td>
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
          ) : (
            <Table head={["Player", "Notification", "Amount", "Status", "Sent"]}>
              {notes.map((n) => (
                <tr key={n.id}>
                  <Td>
                    <span className="font-medium">{n.user_full_name || "Player"}</span>
                    <p className="text-xs text-muted">{n.user_phone}</p>
                  </Td>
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
          )}
          <Pagination page={page} limit={LIMIT} total={data?.total ?? 0} onPage={setPage} />
        </ListState>
      </Card>
    </>
  );
}
