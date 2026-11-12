"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { Field, Input, Select } from "@/components/ui";
import { ConfirmDialog, useToast } from "@/components/overlay";
import { transactionKind } from "@/components/tables";

export const STATUS_OPTIONS = [
  { value: "successful", label: "Successful" },
  { value: "failed", label: "Failed" },
  { value: "rejected", label: "Rejected" },
  { value: "reversed", label: "Reversed (refunded)" },
  { value: "pending", label: "Pending" },
];

/** Changes a transaction's recorded status. It does not move money; the warning says so. */
export function StatusDialog({ tx, onClose, onDone }: { tx: Transaction | null; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [status, setStatus] = useState("successful");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const isWithdrawal = tx ? transactionKind(tx).toLowerCase().includes("withdraw") : false;

  const submit = async () => {
    if (!tx) return;
    if (!reason.trim()) {
      toast("error", "Add a reason. It is saved in the audit log.");
      return;
    }
    setBusy(true);
    try {
      await api(`/admin/histories/transactions/${tx.id}/status`, { method: "PATCH", body: { status, reason: reason.trim() } });
      toast("success", "Status updated.");
      setReason("");
      onDone();
      onClose();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ConfirmDialog
      open={Boolean(tx)}
      title="Change status"
      message={
        tx ? (
          <>
            {transactionKind(tx)} of <span className="font-semibold text-ink">{money(tx.amount)}</span> by {tx.user_full_name || "this player"}, now{" "}
            <span className="font-semibold text-ink">{tx.payment_status || "unknown"}</span>.
            <span className="mt-2 block text-warn">
              This only changes the record. It does not send or return any money.
              {isWithdrawal ? " If the money never reached the player, refund them with Credit on their player page." : ""}
            </span>
          </>
        ) : null
      }
      confirmLabel="Save status"
      busy={busy}
      onConfirm={submit}
      onClose={onClose}
    >
      <Field label="New status">
        <Select value={status} onChange={setStatus} options={STATUS_OPTIONS} className="w-full" />
      </Field>
      <Field label="Reason" hint="Required. For example: confirmed with Nomba, transfer bounced.">
        <Input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} />
      </Field>
    </ConfirmDialog>
  );
}
