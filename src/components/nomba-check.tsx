"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Transaction } from "@/lib/types";
import { Button } from "@/components/ui";
import { useToast } from "@/components/overlay";

/** True for a Nomba deposit that is still waiting on payment confirmation. */
export function canCheckWithNomba(tx: Transaction) {
  return (
    tx.category?.toLowerCase() === "deposit" &&
    tx.payment_method?.toLowerCase() === "nomba" &&
    tx.payment_status?.toLowerCase() === "pending" &&
    Boolean(tx.reference)
  );
}

/**
 * Asks Nomba whether a pending deposit was paid. If it was, the backend credits the
 * player's wallet once and marks the deposit successful.
 */
export function NombaCheckButton({ tx, onDone }: { tx: Transaction; onDone: () => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const check = async () => {
    setBusy(true);
    try {
      const res = await api<{ message?: string; data?: { status?: string } }>(
        `/admin/histories/transactions/${encodeURIComponent(tx.id)}/verify-payment`,
        { method: "POST" },
      );
      const status = res?.data?.status ?? "pending";
      toast(status === "successful" ? "success" : "error", res?.message || `Status: ${status}`);
      if (status !== "pending") onDone();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not reach Nomba.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button size="sm" onClick={check} loading={busy}>
      Check with Nomba
    </Button>
  );
}
