"use client";

import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border border-border bg-surface p-8 text-center">
      <Icon name="fas fa-exclamation-triangle" className="mb-3 block text-[32px] text-danger" />
      <h2 className="text-lg font-semibold">Something went wrong</h2>
      <p className="mt-1 text-[13px] text-muted">{error.message || "An unexpected error occurred."}</p>
      <Button className="mt-5" onClick={reset}>Try again</Button>
    </div>
  );
}
