"use client";

import Link from "next/link";
import { dateTime, money, titleCase } from "@/lib/format";
import { roundResult } from "@/lib/games";
import type { GameRound, Transaction } from "@/lib/types";
import { StatusBadge, Table, Td } from "@/components/ui";
import { GameBadge } from "@/components/game-badge";

/** What a transaction is, in plain words. Admin wallet adjustments carry an ADMIN- reference. */
export function transactionKind(tx: Pick<Transaction, "category" | "transaction_type" | "transaction_reference" | "reference">) {
  const ref = `${tx.transaction_reference || ""} ${tx.reference || ""}`;
  if (ref.includes("ADMIN-CR")) return "Admin credit";
  if (ref.includes("ADMIN-DB") || ref.includes("ADMIN-DREF")) return "Admin debit";
  return titleCase(tx.category || tx.transaction_type);
}

export function TransactionTable({
  rows,
  showPlayer = true,
  action,
}: {
  rows: Transaction[];
  showPlayer?: boolean;
  action?: (tx: Transaction) => React.ReactNode;
}) {
  const head = [...(showPlayer ? ["Player"] : []), "Type", "Amount", "Method", "Reference", "Date", "Status", ...(action ? [""] : [])];
  return (
    <Table head={head}>
      {rows.map((tx) => (
        <tr key={tx.id} className="hover:bg-surface-2/60">
          {showPlayer ? (
            <Td>
              {tx.user_id ? (
                <Link href={`/users/${tx.user_id}`} className="font-medium text-ink hover:text-gold">
                  {tx.user_full_name || "Player"}
                </Link>
              ) : (
                <span className="font-medium">{tx.user_full_name || tx.customer_email || "Player"}</span>
              )}
              <p className="text-xs text-muted">{tx.user_phone ? `+${tx.user_phone.replace(/^\+/, "")}` : tx.customer_email}</p>
            </Td>
          ) : null}
          <Td>{transactionKind(tx)}</Td>
          <Td className="font-semibold tabular-nums">{money(tx.amount)}</Td>
          <Td className="text-muted">{titleCase(tx.payment_method)}</Td>
          <Td className="max-w-[180px] truncate font-mono text-xs text-muted" >
            <span title={tx.transaction_reference || tx.reference}>{tx.transaction_reference || tx.reference || "—"}</span>
          </Td>
          <Td className="whitespace-nowrap text-muted">{dateTime(tx.created_at)}</Td>
          <Td>
            <StatusBadge status={tx.payment_status} />
          </Td>
          {action ? <Td className="text-right">{action(tx)}</Td> : null}
        </tr>
      ))}
    </Table>
  );
}

export function RoundsTable({ rows, showPlayer = true }: { rows: GameRound[]; showPlayer?: boolean }) {
  const head = [...(showPlayer ? ["Player"] : []), "Game", "Stake", "Payout", "Multiplier", "Result", "Played"];
  return (
    <Table head={head}>
      {rows.map((r) => {
        const res = roundResult(r.metadata);
        const outcome = res.won ? "won" : res.draw ? "draw" : "lost";
        return (
          <tr key={r.id} className="hover:bg-surface-2/60">
            {showPlayer ? (
              <Td>
                {r.user_id ? (
                  <Link href={`/users/${r.user_id}`} className="font-medium text-ink hover:text-gold">
                    {r.user_full_name || "Player"}
                  </Link>
                ) : (
                  <span>{r.user_full_name || "Player"}</span>
                )}
                <p className="text-xs text-muted">{r.user_phone ? `+${r.user_phone.replace(/^\+/, "")}` : ""}</p>
              </Td>
            ) : null}
            <Td>
              <GameBadge category={r.game_category} />
            </Td>
            <Td className="tabular-nums">{res.stake ? money(res.stake) : "—"}</Td>
            <Td className={res.payout > 0 ? "font-semibold tabular-nums text-good" : "tabular-nums text-muted"}>{money(res.payout)}</Td>
            <Td className="text-muted">{res.multiplier || "—"}</Td>
            <Td>
              <StatusBadge status={outcome} />
            </Td>
            <Td className="whitespace-nowrap text-muted">{dateTime(r.played_at)}</Td>
          </tr>
        );
      })}
    </Table>
  );
}
