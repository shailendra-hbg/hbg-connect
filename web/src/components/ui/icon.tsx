import { cn } from "@/lib/utils";

/**
 * Font Awesome 5 icon, same markup as the original pages: <i class="fas fa-bars"></i>.
 * `name` is the full class list, e.g. "fas fa-bars" or "far fa-clock".
 */
export function Icon({ name, className, ...props }: { name: string } & React.HTMLAttributes<HTMLElement>) {
  return <i aria-hidden="true" className={cn(name, className)} {...props} />;
}
