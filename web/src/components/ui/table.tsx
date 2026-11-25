import { cn } from "@/lib/utils";

/**
 * Table looks from the original custom.css (styles live in globals.css → .hbg-table):
 * - "custom":    .table.custom-table: light header, used by almost every list page
 * - "navy":      plain .table: navy header (mini/detail tables)
 * - "dashboard": .dashboard-table on dashboard.php
 */
export type TableVariant = "custom" | "navy" | "dashboard";

export function Table({ className, variant = "custom", ...props }: React.TableHTMLAttributes<HTMLTableElement> & { variant?: TableVariant }) {
  return (
    <div className="scroll-thin w-full overflow-x-auto">
      <table className={cn("hbg-table", `t-${variant}`, className)} {...props} />
    </div>
  );
}
export const THead = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <thead {...p} />;
export const TBody = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <tbody {...p} />;
export const TR = (p: React.HTMLAttributes<HTMLTableRowElement>) => <tr {...p} />;
export const TH = (p: React.ThHTMLAttributes<HTMLTableCellElement>) => <th {...p} />;
export const TD = (p: React.TdHTMLAttributes<HTMLTableCellElement>) => <td {...p} />;
