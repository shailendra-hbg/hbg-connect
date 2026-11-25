"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

const MODULE_ICONS: [string, string, string][] = [
  ["/dashboard", "fas fa-tachometer-alt", "bg-primary-soft text-primary"],
  ["/clients", "fas fa-building", "bg-info-soft text-info"],
  ["/suppliers", "fas fa-users", "bg-success-soft text-success"],
  ["/projects", "fas fa-briefcase", "bg-purple-soft text-purple"],
  ["/surveys", "fas fa-clipboard-list", "bg-warning-soft text-warning"],
  ["/integrations", "fas fa-project-diagram", "bg-info-soft text-info"],
  ["/routing", "fas fa-route", "bg-purple-soft text-purple"],
  ["/quality", "fas fa-shield-alt", "bg-success-soft text-success"],
  ["/finance", "fas fa-wallet", "bg-warning-soft text-warning"],
  ["/reports", "fas fa-chart-bar", "bg-info-soft text-info"],
  ["/alerts", "fas fa-bell", "bg-danger-soft text-danger"],
  ["/admin", "fas fa-cog", "bg-primary-soft text-primary"],
  ["/help", "fas fa-life-ring", "bg-primary-soft text-primary"],
];

export function useModuleIcon() {
  const pathname = usePathname();
  const hit = MODULE_ICONS.find(([p]) => pathname === p || pathname.startsWith(p + "/"));
  return { icon: hit?.[1] ?? "fas fa-briefcase", tone: hit?.[2] ?? "bg-purple-soft text-purple" };
}

export function SectionIcon({ className }: { className?: string }) {
  const { icon, tone } = useModuleIcon();
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", tone, className)}>
      <Icon name={icon} className="text-[17px]" />
    </span>
  );
}

/** Title bar (title + breadcrumb) and optional context card, as in the original UI. */
export function PageHeader({
  title, heading, description, crumbs = [], actions, card = true,
}: {
  title: string;
  /** heading inside the context card; defaults to the title */
  heading?: React.ReactNode;
  description?: React.ReactNode;
  crumbs?: { label: string; href?: string }[];
  actions?: React.ReactNode;
  /** set false when the page renders its own hero (detail pages) */
  card?: boolean;
}) {
  return (
    <>
      {/* section.content-header.p-2: sits above .content, so it pulls itself out of main's 15px padding */}
      <div className="-mx-[15px] -mt-[15px] flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
        <h1 className="text-[16px] font-semibold leading-[1.2] text-[rgb(32_38_84/90%)]">{title}</h1>
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center text-xs leading-[29px]">
            <li><Link href="/dashboard" className="text-primary hover:text-gold">Home</Link></li>
            {crumbs.map((c) => (
              <li key={c.label} className="pl-2 text-[#6c757d] before:pr-2 before:content-['/']">
                {c.href ? <Link href={c.href} className="text-primary hover:text-gold">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      </div>
      {card && (heading || description || actions) && (
        <div className="mb-[15px] flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface p-4 shadow-card">
          <div className="flex min-w-0 items-center gap-3">
            <SectionIcon />
            <div className="min-w-0">
              <h2 className="text-[15px] font-medium text-heading">{heading ?? title}</h2>
              {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
    </>
  );
}

/* .section-icon colours (34px tile) */
const SECTION_TONES = {
  blue: "bg-[#edf5ff] text-[#1677ff]", green: "bg-[#e9f8f1] text-[#18a660]", purple: "bg-[#f1edff] text-[#7655df]",
  orange: "bg-[#fff4df] text-[#e09a13]", danger: "bg-[#ffedf0] text-[#dc3545]",
};

/** .client-context: the page's own header card (section icon, name, meta line, actions) used instead of a title bar. */
export function ContextCard({ icon, tone = "blue", title, meta, actions }: {
  icon: string; tone?: keyof typeof SECTION_TONES; title: React.ReactNode; meta?: React.ReactNode; actions?: React.ReactNode;
}) {
  return (
    <div className="mb-[10px] rounded-[6px] bg-white p-4 shadow-card">
      <div className="items-center justify-between md:flex">
        <div className="flex items-center">
          <span className={cn("mr-[11px] inline-flex size-[34px] flex-none items-center justify-center rounded-[8px] font-semibold", SECTION_TONES[tone])}>
            <Icon name={icon} />
          </span>
          <div>
            <h6 className="text-[16px] font-semibold leading-[1.2] text-primary">{title}</h6>
            {meta && <div className="mt-1 text-xs text-[#8991a5]">{meta}</div>}
          </div>
        </div>
        {actions && <div className="mt-3 flex flex-wrap items-center gap-2 md:mt-0">{actions}</div>}
      </div>
    </div>
  );
}
