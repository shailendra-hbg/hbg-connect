"use client";

import { useActionState, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Input, Label, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/submit-button";
import { generateCredential, type KeyState } from "@/app/(app)/clients/actions";

export function GenerateKeyForm({ ownerType, ownerId, ownerOptions }: { ownerType: "client" | "supplier"; ownerId?: number; ownerOptions?: { value: string; label: string }[] }) {
  const [state, action] = useActionState<KeyState, FormData>(generateCredential, undefined);
  const [copied, setCopied] = useState(false);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="ownerType" value={ownerType} />
      {ownerId ? (
        <input type="hidden" name="ownerId" value={ownerId} />
      ) : (
        <div>
          <Label htmlFor="ownerId">{ownerType === "client" ? "Client" : "Supplier"}</Label>
          <Select id="ownerId" name="ownerId" required defaultValue="">
            <option value="" disabled>Select…</option>
            {ownerOptions?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </div>
      )}
      <div>
        <Label htmlFor="label">Label</Label>
        <Input id="label" name="label" required placeholder="e.g. Production key" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="environment">Environment</Label>
          <Select id="environment" name="environment" defaultValue="production">
            <option value="production">Production</option>
            <option value="sandbox">Sandbox</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="expiresInDays">Expires</Label>
          <Select id="expiresInDays" name="expiresInDays" defaultValue="365">
            <option value="90">90 days</option>
            <option value="180">180 days</option>
            <option value="365">1 year</option>
            <option value="0">Never</option>
          </Select>
        </div>
      </div>
      {state?.error && <p className="text-xs text-danger">{state.error}</p>}
      {state?.key && (
        <div className="rounded-md border border-success/30 bg-success-soft p-3">
          <p className="mb-1.5 text-xs font-medium text-success">Key created — copy it now, it won&apos;t be shown again.</p>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded bg-surface px-2 py-1 font-mono text-[11px]">{state.key}</code>
            <button type="button" aria-label="Copy key" className="grid size-7 place-items-center rounded hover:bg-surface" onClick={() => { navigator.clipboard.writeText(state.key!); setCopied(true); }}>
              {copied ? <Icon name="fas fa-check" className="text-success" /> : <Icon name="far fa-copy" />}
            </button>
          </div>
        </div>
      )}
      <SubmitButton className="w-full">Generate key</SubmitButton>
    </form>
  );
}
