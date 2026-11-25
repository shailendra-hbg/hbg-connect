import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * Buttons from custom.css. `.btn` is a 30px-radius pill (12px text, 8px 16px padding) and the
 * colour classes sit on top of it:
 *   primary        .btn-primary        navy gradient pill
 *   gold           .btn-warning        gold gradient pill
 *   secondary      .btn-outline-theme  white, grey border, 6px radius, semibold
 *   light          .btn-light-custom   white, grey border, 7px radius (most toolbar/row buttons)
 *   outline        .btn-outline-primary
 *   danger / danger-outline           Bootstrap .btn-danger / .btn-outline-danger
 * `.btn i { padding-right: 5px }` gives the icon gap.
 */
export const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap border border-transparent text-xs font-normal leading-[18px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-65 [&_i]:pr-[5px] [&_svg]:mr-[5px] [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "rounded-[7px] border-0 bg-[linear-gradient(180deg,rgb(32_38_84/70%),var(--primary))] text-white shadow-[0_10px_30px_-8px_rgba(32,38,84,.6)] cursor-pointer",
        gold: "rounded-[7px] border-0 bg-[linear-gradient(180deg,#ffd84d,#d9a800)] text-[#1f2d3d] shadow-[0_10px_30px_-8px_rgba(245,197,24,.6)] cursor-pointer",
        secondary: "rounded-[6px] border-[#d9dce5] bg-white font-semibold text-primary hover:bg-[#f8f9fa] cursor-pointer",
        light: "rounded-[7px] border-[#dce3eb] bg-white text-[#657087] hover:bg-[#f7f9fc] hover:text-primary cursor-pointer",
        outline: "rounded-[7px] border-primary bg-[rgb(32_38_84/8%)] text-primary hover:border-gold hover:bg-[linear-gradient(180deg,#ffd84d,#d9a800)] cursor-pointer",
        danger: "rounded-[7px] bg-[#dc3545] text-white hover:bg-[#c82333] cursor-pointer",
        "danger-outline": "rounded-[7px] border-[#dc3545] bg-white text-[#dc3545] hover:bg-[#dc3545] hover:text-white cursor-pointer",
        ghost: "rounded-[7px] text-primary hover:bg-surface-2 cursor-pointer",
        link: "border-0 px-0 text-primary underline-offset-4 hover:text-gold hover:underline cursor-pointer",
      },
      size: {
        sm: "px-[13px] py-1.5",
        md: "px-4 py-2",
        /* .action-btn: 29px square row button */
        icon: "size-[29px] rounded-[5px] border-[#e1e3e7] p-0 [&_i]:pr-0 [&_svg]:mr-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function ButtonLink({
  className, variant, size, ...props
}: React.ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
