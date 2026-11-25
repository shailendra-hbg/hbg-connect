import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

type Tone = "navy" | "primary" | "success" | "warning" | "danger" | "info" | "purple";

/* .summary-icon and its colour variants (the plain one is a navy tint) */
const icons: Record<Tone, string> = {
  navy: "bg-[rgba(32,38,84,.08)] text-primary",
  primary: "bg-[#e8f3ff] text-[#176dc5]",
  info: "bg-[#e8f3ff] text-[#176dc5]",
  success: "bg-[#e6f8ef] text-[#149557]",
  warning: "bg-[#fff3d9] text-[#ad7300]",
  danger: "bg-[#ffeaed] text-[#c83243]",
  purple: "bg-[#f1edff] text-[#7655df]",
};

/* .summary-change.green / .yellow / .red */
/* plus Bootstrap .text-success / .text-danger and no class (body colour) */
const CHANGE = { green: "text-[#49ae9c]", yellow: "text-[#e3b10e]", red: "text-[#d9534f]", muted: "text-[#777]", success: "text-[#28a745]", danger: "text-[#dc3545]", plain: "text-[#212529]" };
export type ChangeTone = keyof typeof CHANGE;
const defaultChange = (t: Tone): ChangeTone => (t === "warning" ? "yellow" : t === "danger" ? "red" : "green");

/** .summary-card: label, big navy value, coloured change line (optional icon), round icon top-right */
export function StatCard({
  label, value, hint, hintTone, hintIcon, tone = "navy", icon,
}: {
  label: string; value: React.ReactNode; hint?: React.ReactNode; hintTone?: ChangeTone; hintIcon?: string;
  tone?: Tone; icon?: React.ReactNode;
}) {
  return (
    <div className="relative h-full rounded-[6px] bg-white p-4 shadow-card">
      <div className="mb-1 text-xs text-[#777]">{label}</div>
      <div className="text-[22px] font-bold leading-none text-primary">{value}</div>
      {hint && (
        <div className={cn("mt-[7px] text-[11px] font-semibold", CHANGE[hintTone ?? defaultChange(tone)])}>
          {hintIcon && <><Icon name={hintIcon} /> </>}{hint}
        </div>
      )}
      {icon && (
        <span className={cn("absolute right-[17px] top-[22px] flex size-[45px] items-center justify-center rounded-full text-[18px] [&_svg]:size-[18px]", icons[tone])}>{icon}</span>
      )}
    </div>
  );
}

/** a Bootstrap .row of .col-lg-3 / .col-md-6 summary cards (15px gutters, cards have mb-10px) */
export function StatGrid({ children, cols = 4, at = "lg" }: { children: React.ReactNode; cols?: 3 | 4 | 5; at?: "lg" | "xl" }) {
  const c = at === "xl"
    ? { 3: "xl:grid-cols-3", 4: "xl:grid-cols-4", 5: "xl:grid-cols-5" }[cols]
    : { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" }[cols];
  return <div className={cn("mb-[10px] grid grid-cols-1 gap-x-[15px] gap-y-[10px] md:grid-cols-2", c)}>{children}</div>;
}
