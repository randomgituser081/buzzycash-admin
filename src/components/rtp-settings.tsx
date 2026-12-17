"use client";

import { useEffect, useMemo, useState } from "react";
import { api, useApi } from "@/lib/api";
import { Button, Card, CardHeader, cn } from "@/components/ui";
import { useToast } from "@/components/overlay";

type Rtp = { crash: number; mines: number; tennis: number; racing: number };

const GAMES: { key: keyof Rtp; label: string; note: string }[] = [
  { key: "crash", label: "Crash", note: "Rocket crash game" },
  { key: "mines", label: "Mines", note: "Gems and mines grid" },
  { key: "tennis", label: "Tennis 3D", note: "Rally crash game" },
  { key: "racing", label: "Car Racing 3D", note: "Highway crash game" },
];

const PRESETS = [95, 96, 97];
const MIN = 85;
const MAX = 99;

const naira = (v: number) => `₦${Math.round(v).toLocaleString("en-NG")}`;

function verdict(rtp: number): { text: string; tone: "ok" | "warn" | "bad" } {
  if (!Number.isFinite(rtp) || rtp < MIN || rtp > MAX) return { text: `Must be between ${MIN}% and ${MAX}%`, tone: "bad" };
  if (rtp < 90) return { text: "Very tight: players will feel they lose fast", tone: "warn" };
  if (rtp > 98) return { text: "Very generous: thin margin for fees and bonuses", tone: "warn" };
  if (rtp >= 95 && rtp <= 97) return { text: "Market standard", tone: "ok" };
  return { text: "Within the normal range", tone: "ok" };
}

/** Return-to-player for the in-house games. Saved values apply to new rounds immediately. */
export function RtpSettings() {
  const toast = useToast();
  const { data, error, loading, reload } = useApi<Rtp>("/admin/settings/rtp");
  const [form, setForm] = useState<Record<keyof Rtp, string>>({ crash: "", mines: "", tennis: "", racing: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        crash: String(data.crash),
        mines: String(data.mines),
        tennis: String(data.tennis),
        racing: String(data.racing),
      });
    }
  }, [data]);

  const values = useMemo(
    () => Object.fromEntries(GAMES.map((g) => [g.key, Number(form[g.key])])) as Rtp,
    [form],
  );
  const invalid = GAMES.some((g) => verdict(values[g.key]).tone === "bad");
  const changed = data ? GAMES.some((g) => Math.abs(values[g.key] - data[g.key]) > 1e-9) : false;

  const setAll = (v: number) => setForm({ crash: String(v), mines: String(v), tennis: String(v), racing: String(v) });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return toast("error", `Every RTP must be between ${MIN}% and ${MAX}%.`);
    const summary = GAMES.map((g) => `${g.label}: ${values[g.key]}%`).join("\n");
    if (!window.confirm(`Apply these RTP settings to all new rounds?\n\n${summary}`)) return;
    setBusy(true);
    try {
      await api("/admin/settings/rtp", { method: "PUT", body: values });
      toast("success", "RTP saved. New rounds use it now.");
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not save the RTP settings.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="xl:col-span-2">
      <CardHeader
        title="Game RTP (return to player)"
        subtitle="The share of all stakes paid back to players over time. The rest is the house margin. Applies to new rounds immediately; rounds already in play keep their RTP. Players do not see these numbers."
        action={
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">Set all to</span>
            {PRESETS.map((p) => (
              <Button key={p} type="button" size="sm" variant="secondary" onClick={() => setAll(p)} disabled={loading}>
                {p}%
              </Button>
            ))}
          </div>
        }
      />
      {error ? <p className="px-5 pt-4 text-sm text-bad">{error}</p> : null}
      <form onSubmit={save} className="p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {GAMES.map((g) => {
            const v = values[g.key];
            const check = verdict(v);
            const edge = Number.isFinite(v) ? 100 - v : 0;
            const saved = data?.[g.key];
            return (
              <div key={g.key} className="rounded-xl border border-line bg-surface-2 p-4">
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-semibold text-ink">{g.label}</p>
                  {saved !== undefined && Math.abs(saved - v) > 1e-9 ? (
                    <span className="text-[11px] text-gold">was {saved}%</span>
                  ) : null}
                </div>
                <p className="text-xs text-muted">{g.note}</p>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min={MIN}
                    max={MAX}
                    value={form[g.key]}
                    onChange={(e) => setForm((f) => ({ ...f, [g.key]: e.target.value }))}
                    disabled={loading}
                    className="h-11 w-24 rounded-lg border border-line bg-bg px-3 text-lg font-bold text-ink outline-none focus:border-gold"
                    aria-label={`${g.label} RTP percent`}
                  />
                  <span className="text-lg font-bold text-muted">%</span>
                </div>
                <p
                  className={cn(
                    "mt-2 text-xs font-medium",
                    check.tone === "ok" && "text-good",
                    check.tone === "warn" && "text-gold",
                    check.tone === "bad" && "text-bad",
                  )}
                >
                  {check.text}
                </p>
                {check.tone !== "bad" ? (
                  <p className="mt-1 text-xs text-muted">
                    House keeps {edge.toFixed(1)}%: about {naira(edge * 10000)} per ₦1,000,000 staked
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          {changed ? <span className="text-xs text-gold">Unsaved changes</span> : null}
          <Button type="submit" loading={busy} disabled={loading || invalid || !changed}>
            Save RTP
          </Button>
        </div>
      </form>
    </Card>
  );
}
