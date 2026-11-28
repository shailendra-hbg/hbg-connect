import { cn } from "@/lib/utils";

/* .form-control / .custom-select: 36px, 6px radius, inset shadow, green focus */
const field = "h-9 w-full rounded-[6px] border border-input bg-surface px-3 text-[13px] text-[#495057] shadow-[inset_0_1px_2px_rgba(0,0,0,.075)] placeholder:text-muted/80 focus:border-focus focus:outline-none focus:ring-[0.15rem] focus:ring-focus/15 disabled:bg-surface-2 aria-[invalid=true]:border-[#dc5964]";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(field, className)} {...props} />;
}

export function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(field, "pr-8", className)} {...props}>{children}</select>;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(field, "h-auto min-h-20 py-2", className)} {...props} />;
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-[13px] font-medium text-heading", className)} {...props} />;
}

/* .input-group with a grey prepend addon (icon or text) */
export function InputGroup({ addon, className, ...props }: React.ComponentProps<"input"> & { addon: React.ReactNode }) {
  return (
    <div className="flex">
      <span className="grid shrink-0 place-items-center rounded-l-md border border-r-0 border-input bg-[#e9ecef] px-3 text-xs text-[#495057] [&_svg]:size-3.5">{addon}</span>
      <input className={cn(field, "rounded-l-none", className)} {...props} />
    </div>
  );
}

/* .custom-switch: green when on */
export function Switch({ label, className, ...props }: Omit<React.ComponentProps<"input">, "type"> & { label: React.ReactNode }) {
  return (
    <label className={cn("relative inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-semibold text-heading", className)}>
      <input type="checkbox" className="peer sr-only" {...props} />
      <span className="relative h-[18px] w-8 shrink-0 rounded-full border border-[#adb5bd] bg-white transition after:absolute after:left-[2px] after:top-[2px] after:size-3 after:rounded-full after:bg-[#adb5bd] after:transition peer-checked:border-focus peer-checked:bg-focus peer-checked:after:translate-x-[14px] peer-checked:after:bg-white peer-focus-visible:ring-[0.15rem] peer-focus-visible:ring-focus/25" />
      {label}
    </label>
  );
}

/** Field error, or a muted hint when there is no error. */
export function FieldNote({ error, hint }: { error?: string; hint?: React.ReactNode }) {
  /* Bootstrap .invalid-feedback: 80% size, #dc3545 */
  if (error) return <p className="mt-1 text-[80%] text-[#dc3545]" role="alert">{error}</p>;
  return hint ? <p className="mt-1 text-[11px] text-muted">{hint}</p> : null;
}
