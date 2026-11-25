import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

/* .activity-icon colours used across the detail pages */
export const ACTIVITY_TONES = {
  blue: "bg-[#e9f3ff] text-[#007bff]",
  green: "bg-[#e7f8ef] text-[#19a963]",
  purple: "bg-[#f1ecff] text-[#7950df]",
  orange: "bg-[#fff3dd] text-[#e09a13]",
  red: "bg-[#ffedf0] text-[#dc3545]",
} as const;

export type ActivityItem = { icon: string; tone: keyof typeof ACTIVITY_TONES; title: React.ReactNode; text?: React.ReactNode; time: React.ReactNode };

/** .activity-list: round 34px icon, title, description and grey time, rows split by a hairline. */
export function ActivityList({ items, empty = "No activity yet." }: { items: ActivityItem[]; empty?: string }) {
  if (items.length === 0) return <p className="py-3 text-xs text-[#8f97a9]">{empty}</p>;
  return (
    <ul>
      {items.map((a, i) => (
        <li key={i} className="flex border-b border-[#edf0f3] py-3.5 last:border-b-0">
          <span className={cn("mr-3 flex size-[34px] flex-none items-center justify-center rounded-full text-xs", ACTIVITY_TONES[a.tone])}><Icon name={a.icon} /></span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-primary">{a.title}</div>
            {a.text && <div className="mt-0.5 text-[11px] leading-[1.6] text-[#747a84]">{a.text}</div>}
            <div className="mt-[3px] text-[10px] text-[#adb3bf]">{a.time}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
