"use client";

import { useState } from "react";
import { api, useApi } from "@/lib/api";
import { Button, Card, CardHeader, Field, Input, ListState, PageHeader } from "@/components/ui";
import { useToast } from "@/components/overlay";

type Announcement = { type: string; title: string; message: string; sent_at: string; recipients: number };
type Data = { announcements: Announcement[]; categories: Record<string, string> };

const CATEGORY_ORDER = ["new_game", "daily_bonus", "challenge", "app_update"];
const FALLBACK_LABELS: Record<string, string> = {
  new_game: "New game",
  daily_bonus: "Daily bonus",
  challenge: "Social media challenge",
  app_update: "App update",
};

export default function AnnouncementsPage() {
  const toast = useToast();
  const { data, error, loading, reload } = useApi<Data>("/admin/notifications/broadcasts");
  const labels = data?.categories ?? FALLBACK_LABELS;
  const [type, setType] = useState("new_game");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      const res = await api<{ message?: string; data?: { recipients?: number } }>("/admin/notifications/broadcast", {
        method: "POST",
        body: { type, title, message },
      });
      toast("success", `Sent to ${res?.data?.recipients ?? 0} players.`);
      setTitle("");
      setMessage("");
      setConfirming(false);
      reload();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not send the announcement.");
    } finally {
      setBusy(false);
    }
  };

  const ready = title.trim().length >= 3 && message.trim().length >= 3;

  return (
    <>
      <PageHeader
        title="Announcements"
        subtitle="Notify every player about a new game, a daily bonus, a social media challenge or an app update. Account security notices are sent automatically."
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="New announcement" subtitle="It appears in every player's Notifications in the app." />
          <div className="space-y-4 p-5">
            <Field label="Category">
              <div className="flex flex-wrap gap-2">
                {CATEGORY_ORDER.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setType(c)}
                    className={
                      "rounded-full border px-3 py-1.5 text-sm " +
                      (type === c ? "border-gold bg-gold/15 text-ink" : "border-line text-muted hover:border-gold/60")
                    }
                  >
                    {labels[c] ?? c}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Title" hint="Short and clear, up to 120 characters.">
              <Input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Mines is here" />
            </Field>
            <Field label="Message" hint="Up to 1000 characters.">
              <textarea
                value={message}
                maxLength={1000}
                rows={5}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Find the gems, dodge the mines and cash out any time. Play now from the Home screen."
                className="w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ink outline-none focus:border-gold"
              />
            </Field>
            {confirming ? (
              <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 text-sm">
                <p className="font-semibold text-ink">Send this to every active player?</p>
                <p className="mt-1 text-muted">This cannot be unsent.</p>
                <div className="mt-3 flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>
                    Cancel
                  </Button>
                  <Button onClick={send} loading={busy}>
                    Yes, send it
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                <Button onClick={() => setConfirming(true)} disabled={!ready}>
                  Send to all players
                </Button>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Sent announcements" />
          <ListState loading={loading} error={error} empty={!data?.announcements?.length} emptyTitle="Nothing sent yet" onRetry={reload}>
            <ul className="divide-y divide-line">
              {(data?.announcements ?? []).map((a) => (
                <li key={`${a.type}-${a.sent_at}-${a.title}`} className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-gold/15 px-2 py-0.5 text-xs font-semibold text-ink">{labels[a.type] ?? a.type}</span>
                    <span className="text-xs text-muted">
                      {new Date(a.sent_at).toLocaleString()} · {a.recipients} players
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-ink">{a.title}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted">{a.message}</p>
                </li>
              ))}
            </ul>
          </ListState>
        </Card>
      </div>
    </>
  );
}
