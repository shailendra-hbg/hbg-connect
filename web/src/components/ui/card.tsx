import { cn } from "@/lib/utils";

/* .payslip-card: white, 6px radius, soft shadow */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-md bg-surface shadow-card", className)} {...props} />;
}

/* .section-icon colour variants */
const ICON_TONES = {
  info: "bg-[#edf5ff] text-[#1677ff]",
  green: "bg-[#e9f8f1] text-[#18a660]",
  purple: "bg-purple-soft text-purple",
  orange: "bg-[#fff4df] text-[#e09a13]",
  danger: "bg-[#ffedf0] text-[#dc3545]",
  /* .section-icon.red: default tile with the .red text colour */
  red: "bg-[#edf5ff] text-[#d9534f]",
};

export function CardHeader({
  title, description, actions, icon, iconTone = "info", className,
}: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; icon?: React.ReactNode; iconTone?: keyof typeof ICON_TONES; className?: string }) {
  return (
    /* .card-header with .section-heading: 34px .section-icon, 16px .card-title, 11px .section-subtitle */
    <div className={cn("flex flex-wrap items-center justify-between gap-3 border-b border-black/[.125] px-5 py-3", className)}>
      <div className="flex min-w-0">
        {icon && <span className={cn("mr-[11px] inline-flex size-[34px] flex-none items-center justify-center rounded-lg text-xs font-semibold [&_svg]:size-3.5", ICON_TONES[iconTone])}>{icon}</span>}
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold leading-[1.2] text-[rgb(32_38_84/90%)]">{title}</h2>
          {description && <p className="mt-0.5 text-[11px] text-[#969daf]">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-4", className)} {...props} />;
}
