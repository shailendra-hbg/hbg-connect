import { cn } from "@/lib/utils";

/** .health-item: name + value with an optional 6px progress bar (green ≥98, yellow ≥90, red below). */
export function HealthItem({ name, value, bar, valueClass }: { name: string; value: React.ReactNode; bar?: number; valueClass?: string }) {
  return (
    <div className="border-b border-[#f0f2f5] py-2 last:border-b-0">
      <div className="flex justify-between text-xs">
        <span className="font-semibold text-[#4b5570]">{name}</span>
        <span className={cn("font-bold text-primary", valueClass)}>{value}</span>
      </div>
      {bar !== undefined && (
        <div className="mt-[7px] h-1.5 overflow-hidden rounded-[10px] bg-[#edf1f5]">
          <div className={cn("h-full", bar >= 98 ? "bg-[#28a745]" : bar >= 90 ? "bg-[#ffc107]" : "bg-[#dc3545]")} style={{ width: `${Math.min(100, bar)}%` }} />
        </div>
      )}
    </div>
  );
}
