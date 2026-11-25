"use client";

import { useFormStatus } from "react-dom";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

export function SubmitButton({ children, variant, size, className }: { children: React.ReactNode; variant?: "primary" | "secondary" | "danger" | "danger-outline" | "ghost"; size?: "sm" | "md"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} variant={variant} size={size} className={className}>
      {pending && <Icon name="fas fa-spinner fa-spin" />}
      {children}
    </Button>
  );
}
