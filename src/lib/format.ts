const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 });
const count = new Intl.NumberFormat("en-NG");

export function money(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return naira.format(Number.isFinite(n) ? n : 0);
}

export function num(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return count.format(Number.isFinite(n) ? n : 0);
}

export function pct(part: number, whole: number) {
  if (!whole) return "—";
  return `${((part / whole) * 100).toFixed(1)}%`;
}

function valid(d: Date) {
  // Go zero time and unset timestamps come back as year 1.
  return !Number.isNaN(d.getTime()) && d.getFullYear() > 1971;
}

export function dateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (!valid(d)) return "—";
  return d.toLocaleString("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function dateOnly(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (!valid(d)) return "—";
  return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
}

export function ago(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (!valid(d)) return "";
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  if (days < 30) return `${days} d ago`;
  return dateOnly(value);
}

export function titleCase(value?: string | null) {
  if (!value) return "—";
  return value
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
