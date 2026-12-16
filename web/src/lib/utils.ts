import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const nf = new Intl.NumberFormat("en-US");
const cf = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const fmt = {
  num: (n: number | null | undefined) => (n == null ? "—" : nf.format(n)),
  compact: (n: number | null | undefined) => (n == null ? "—" : cf.format(n)),
  pct: (n: number | null | undefined, digits = 1) => (n == null || Number.isNaN(n) ? "—" : `${n.toFixed(digits)}%`),
  money: (n: number | null | undefined, currency = "USD") =>
    n == null
      ? "—"
      : new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(n),
  moneyCompact: (n: number | null | undefined, currency = "USD") =>
    n == null
      ? "—"
      : new Intl.NumberFormat("en-US", { style: "currency", currency, notation: "compact", maximumFractionDigits: 1 }).format(n),
  date: (d: Date | string | null | undefined) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—",
  dateTime: (d: Date | string | null | undefined) =>
    d
      ? new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
      : "—",
  ms: (n: number | null | undefined) => (n == null ? "—" : `${nf.format(Math.round(n))} ms`),
  ago: (d: Date | string | null | undefined) => {
    if (!d) return "—";
    const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    return `${Math.floor(s / 86400)} d ago`;
  },
};

export function titleCase(s: string | null | undefined) {
  if (!s) return "—";
  return s.replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function toDateInput(d: Date | string | null | undefined) {
  if (!d) return "";
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
}

export function nextCode(prefix: string, lastId: number | null | undefined, width = 6) {
  return `${prefix}-${String((lastId ?? 0) + 1).padStart(width, "0")}`;
}

/** an API path with its ids replaced (/getSurveyTargeting/4665209 → /getSurveyTargeting/{id}), so calls about different surveys count as one endpoint */
export const routeOf = (p: string) => p.split("?")[0].replace(/\/(\d+|[A-Z]{2,4}-\d{3,}|[0-9a-f]{16,}|[0-9a-f-]{36})(?=\/|$)/gi, "/{id}");

/** "Acme Corporation" → "AC", "Acme" → "AC" (the .summary-avatar tile) */
export function initialsOf(name: string, fallback = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[1][0]).toUpperCase();
}
