"use client";

/* Shared pieces of the API credential pages (client credentials, supplier API configuration):
   the gold warning, copyable credential fields and the one-time secret dialog. */

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

/* .alert-warning (gold) */
export function Warning({ icon = "fas fa-exclamation-triangle", children, className }: { icon?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 rounded-lg border border-[#f6dfaa] bg-[#fff9eb] p-2.5 text-[10px] leading-[15px] text-[#745f29] shadow-[0_0_10px_rgba(0,0,0,.1)]", className)}>
      <Icon name={icon} className="mr-1" />{children}
    </div>
  );
}

export const copy = async (text: string, what: string) => {
  try { await navigator.clipboard.writeText(text); toast.success(`${what} copied`); } catch { toast.error("Copy failed. Select the text and copy it manually."); }
};

/* .field-label + .credential-field with .field-action buttons */
export function CopyField({ label, value, masked, onReveal }: { label: string; value: string; masked?: boolean; onReveal?: () => void }) {
  return (
    <div>
      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[.45px] text-[#8c94a6]">{label}</div>
      <div className="flex h-[37.6px] items-center overflow-hidden rounded-[7px] border border-[#e1e7ed] bg-[#f8fafc]">
        <div className="min-w-0 flex-1 truncate px-3 text-xs text-[#39435d]">{masked ? "••••••••••••••••••••••••••••••••" : value}</div>
        {onReveal && (
          <button type="button" onClick={onReveal} title="Reveal secret" aria-label={`Reveal ${label}`} className="h-9 w-[39px] flex-none border-l border-[#e1e7ed] bg-white text-xs text-[#737d91] hover:text-primary">
            <Icon name="far fa-eye" />
          </button>
        )}
        <button type="button" onClick={() => (masked ? onReveal?.() : copy(value, label))} title={`Copy ${label}`} aria-label={`Copy ${label}`}
          className="h-9 w-[39px] flex-none border-l border-[#e1e7ed] bg-white text-xs text-[#737d91] hover:text-primary">
          <Icon name="far fa-copy" />
        </button>
      </div>
    </div>
  );
}

export const secretOnce = () => toast.info("Secrets are shown only once, when they are generated or rotated. Rotate the secret to get a new one.");

/* "Credential Generated" result */
export function SecretResult({ keyValue, secret, onClose, title = "Credential Generated" }: { keyValue?: string; secret: string; onClose: () => void; title?: string }) {
  return (
    <Modal open onClose={onClose} title={title} footer={<Button size="sm" className="rounded-[7px]" onClick={onClose}>I&apos;ve Saved the Secret</Button>}>
      <Warning><strong>Copy this secret now.</strong> For security reasons, you will not be able to view it again.</Warning>
      {keyValue && (
        <div className="mb-4">
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[.45px] text-[#8c94a6]">API Key</div>
          <div className="break-all rounded-[7px] border border-[#e1e7ed] bg-[#f8fafc] px-3 py-2 font-mono text-xs text-[#39435d]">{keyValue}</div>
          <Button variant="light" size="sm" className="mt-2" onClick={() => copy(keyValue, "API key")}><Icon name="far fa-copy" />Copy API Key</Button>
        </div>
      )}
      <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[.45px] text-[#8c94a6]">{keyValue ? "API Secret" : "Signing Secret"}</div>
      <div className="break-all rounded-[7px] border border-[#e1e7ed] bg-[#f8fafc] px-3 py-2 font-mono text-xs text-[#39435d]">{secret}</div>
      <Button size="sm" className="mt-2 rounded-[7px]" onClick={() => copy(secret, "Secret")}><Icon name="far fa-copy" />Copy Secret</Button>
      {keyValue && (
        /* what the API expects in the token header: key and secret joined by a dot */
        <div className="mt-4 rounded-[7px] border border-[#cdebd9] bg-[#f1faf5] p-3">
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[.45px] text-[#18a660]">Full Token (send this as the API token)</div>
          <div className="break-all font-mono text-xs text-[#39435d]">{keyValue}.{secret}</div>
          <Button size="sm" className="mt-2 rounded-[7px]" onClick={() => copy(`${keyValue}.${secret}`, "Full token")}><Icon name="far fa-copy" />Copy Full Token</Button>
        </div>
      )}
    </Modal>
  );
}
