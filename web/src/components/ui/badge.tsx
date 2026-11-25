import { cn, titleCase } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "primary" | "blue" | "indigo" | "user" | "system";

/* .status-badge colours from the original UI */
const tones: Record<Tone, string> = {
  neutral: "bg-[#eef1f5] text-[#687187] before:bg-[#8d95a7]",
  success: "bg-success-soft text-success before:bg-[#1dbd6c]",
  warning: "bg-warning-soft text-warning before:bg-warning",
  danger: "bg-danger-soft text-danger before:bg-danger",
  info: "bg-[#e9f5fa] text-[#267a95] before:bg-[#267a95]",
  primary: "bg-purple-soft text-purple before:bg-purple",
  /* .event-info-badge */
  blue: "bg-[#e8f3ff] text-[#176dc5] before:bg-[#176dc5]",
  /* .status-pending */
  indigo: "bg-[#edf0fc] text-[#6978a8] before:bg-[#6978a8]",
  /* .badge-user / .badge-system (activity actors) */
  user: "bg-[#f2edff] text-[#7354c7] before:bg-[#7354c7]",
  system: "bg-[#edf1ff] text-[#4758a9] before:bg-[#4758a9]",
};

/** Pill without dot (types, sources, counts). */
export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium leading-none", tones[tone], "before:hidden", className)}>
      {children}
    </span>
  );
}

const STATUS_TONES: Record<string, Tone> = {
  active: "success", healthy: "success", live: "success", delivered: "success", completed: "success", paid: "success",
  pass: "success", mapped: "success", resolved: "success", good: "success", complete: "success", routed: "info",
  pending: "warning", testing: "warning", degraded: "warning", paused: "warning", setup: "warning", ready: "info",
  sent: "info", acknowledged: "info", flag: "warning", watch: "warning", draft: "neutral", overquota: "warning",
  inactive: "neutral", closed: "neutral", archived: "neutral", "n/a": "neutral", "not monitored": "neutral",
  expired: "neutral", void: "neutral", cancelled: "neutral", reconciliation: "primary", full: "primary",
  suspended: "danger", down: "danger", failed: "danger", overdue: "danger", block: "danger", blocked: "danger",
  error: "danger", unmapped: "warning", open: "danger", risk: "danger", terminate: "neutral", revoked: "neutral",
  critical: "danger", high: "warning", medium: "info", low: "neutral",
  enabled: "success", restricted: "warning", approved: "success", "in review": "info", rejected: "danger", "not started": "neutral",
};

/** .status-badge: pill with a coloured dot. */
export function StatusBadge({ value, label, tone: forced }: { value: string | null | undefined; label?: string; tone?: Tone }) {
  const tone = forced ?? STATUS_TONES[(value ?? "").toLowerCase()] ?? "neutral";
  return (
    <span className={cn(
      "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-[5px] align-middle text-[10px] font-medium leading-none",
      "before:mr-1.5 before:size-1.5 before:rounded-full before:content-['']", tones[tone],
    )}>
      {label ?? titleCase(value)}
    </span>
  );
}

/* .type-badge: grey label chip */
export function TypeBadge({ children }: { children: React.ReactNode }) {
  return <span className="whitespace-nowrap rounded-[4px] bg-[#eef0f8] px-[7px] py-1 text-[10px] font-medium text-[#657087]">{children}</span>;
}

/* .health + .health-dot (healthy / degraded / offline / n/a) */
const HEALTH = {
  healthy: ["text-[#148d54]", "bg-[#19b66a] shadow-[0_0_0_3px_rgba(25,182,106,.10)]"],
  degraded: ["text-[#ad7300]", "bg-[#f5a623] shadow-[0_0_0_3px_rgba(245,166,35,.10)]"],
  offline: ["text-[#c83243]", "bg-[#ff4055]"],
  na: ["text-[#8991a5]", "bg-[#aab0bc]"],
} as const;
const HEALTH_OF: Record<string, keyof typeof HEALTH> = { healthy: "healthy", degraded: "degraded", down: "offline", offline: "offline" };

export function HealthStatus({ value, label }: { value: string | null | undefined; label?: string }) {
  const [text, dot] = HEALTH[HEALTH_OF[(value ?? "").toLowerCase()] ?? "na"];
  const name = label ?? ((value ?? "").toLowerCase() === "down" ? "Offline" : (value ?? "").toLowerCase() === "n/a" ? "N/A" : titleCase(value));
  return (
    <div className={cn("flex items-center whitespace-nowrap text-[10px] font-semibold", text)}>
      <span className={cn("mr-1.5 size-[7px] rounded-full", dot)} />{name}
    </div>
  );
}

/* .status-pill (success / warning / danger / info / purple / light) */
const PILL = {
  success: "text-[#238c7d] bg-[rgba(73,174,156,.14)]", warning: "text-[#aa8100] bg-[rgba(227,177,14,.15)]",
  danger: "text-[#c44242] bg-[rgba(217,70,70,.12)]", info: "bg-[#f0f1f3] text-[#686e78]",
  purple: "bg-[#f3e9f7] text-[#7a3f8f]", light: "bg-[#eef1f5] text-[#617088]",
};
export type PillTone = keyof typeof PILL;
export function Pill({ tone, dot, children }: { tone: PillTone; dot?: boolean; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-[5px] whitespace-nowrap rounded-[14px] px-[7px] py-1 text-[10px] font-semibold leading-none", PILL[tone])}>
      {dot && <i aria-hidden className="fas fa-circle text-[8px]" />}{children}
    </span>
  );
}
