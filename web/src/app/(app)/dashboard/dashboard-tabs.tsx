import Link from "next/link";
import { Icon } from "@/components/ui/icon";

/* PRD 11.4: the role dashboards, one tab each. Quality and Finance open their module dashboards. */
export const DASHBOARDS: [string, string, string][] = [
  ["/dashboard/executive", "Executive", "fas fa-chart-line"], ["/dashboard/operations", "Operations", "fas fa-tasks"], ["/dashboard", "API Operations", "fas fa-plug"],
  ["/dashboard/supply", "Supply", "fas fa-truck"], ["/quality", "Quality", "fas fa-shield-alt"], ["/finance", "Finance", "fas fa-coins"],
];

export function DashboardTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Dashboards" className="mb-4 flex flex-wrap gap-1.5">
      {DASHBOARDS.map(([href, label, icon]) => (
        <Link key={href} href={href} aria-current={active === href ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${active === href ? "border-primary bg-primary text-white" : "border-[#dce3eb] bg-white text-[#657087] hover:text-primary"}`}>
          <Icon name={icon} />{label}</Link>
      ))}
    </nav>
  );
}
