"use client";

/* client-credentials.php: credential box with the Production / Sandbox switch, rotate / revoke /
   generate modals, API configuration, IP whitelist, webhook security. */

import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/form-kit";
import { Input } from "@/components/ui/form";
import { StatusBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CopyField, SecretResult, Warning, secretOnce } from "@/components/credential-ui";
export { CopyField };
import { generateCredential, revokeCredential, type KeyState } from "../../actions";
import { addClientIp, removeClientIp, rotateCredential, rotateWebhookSecret, type SecretState } from "./actions";

export type Credential = {
  id: number; label: string; keyPrefix: string; environment: string; status: string;
  created: string; createdAt: string; createdBy: string; lastUsed: string | null; expires: string;
};
type Env = "production" | "sandbox";

/* ---------------- API Credential card ---------------- */

export function CredentialCard({ clientId, clientName, credentials, canWrite }: { clientId: number; clientName: string; credentials: Credential[]; canWrite: boolean }) {
  const [env, setEnv] = useState<Env>("production");
  const [modal, setModal] = useState<null | "generate" | "rotate" | "revoke">(null);
  const cred = credentials.find((c) => c.environment === env);

  const [genState, generate, generating] = useActionState<KeyState, FormData>(generateCredential, undefined);
  const [rotState, rotate, rotating] = useActionState<SecretState, FormData>(rotateCredential.bind(null, cred?.id ?? 0), undefined);
  const [revokeText, setRevokeText] = useState("");
  const [revoking, startRevoke] = useTransition();
  const [result, setResult] = useState<{ key?: string; secret: string } | null>(null);

  useEffect(() => {
    if (genState?.key) { const [key, secret] = genState.key.split("."); setResult({ key, secret }); setModal(null); } // eslint-disable-line react-hooks/set-state-in-effect
    else if (genState?.error) toast.error(genState.error);
  }, [genState]);
  useEffect(() => {
    if (rotState?.secret) { setResult({ key: rotState.key, secret: rotState.secret }); setModal(null); } // eslint-disable-line react-hooks/set-state-in-effect
    else if (rotState?.error) toast.error(rotState.error);
  }, [rotState]);

  return (
    <>
      <Card className="mb-[10px]">
        <CardHeader icon={<Icon name="fas fa-key" />} iconTone="green" title="API Credential" description="Active authentication credentials for this client"
          actions={<>
            <div className="flex rounded-lg bg-[#f1f4f8] p-1" role="tablist" aria-label="Environment">
              {(["production", "sandbox"] as const).map((e) => (
                <button key={e} type="button" role="tab" aria-selected={env === e} onClick={() => setEnv(e)}
                  className={cn("rounded-[6px] px-[13px] py-1.5 text-xs font-semibold", env === e ? "bg-white text-primary shadow-[0_1px_4px_rgba(32,38,84,.09)]" : "text-[#69748c] hover:text-primary")}>
                  {e === "production" ? "Production" : "Sandbox"}
                </button>
              ))}
            </div>
            {canWrite && <Button size="sm" className="rounded-[7px]" onClick={() => setModal("generate")}><Icon name="fas fa-plus" />Generate Credential</Button>}
          </>} />
        <div className="p-5">
          {!cred ? (
            <div className="rounded-[9px] border border-dashed border-[#e3e8ee] py-10 text-center text-xs text-[#8f97a9]">
              <Icon name="fas fa-key" className="mb-2 block text-xl text-[#c3c9d4]" />
              No active {env} credential for this client.
              {canWrite && <div className="mt-3"><Button size="sm" variant="light" onClick={() => setModal("generate")}><Icon name="fas fa-plus" />Generate {env} credential</Button></div>}
            </div>
          ) : (
            <div className="overflow-hidden rounded-[9px] border border-[#e3e8ee] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf0f4] bg-[#fafcfe] px-3.5 py-2">
                <div className="flex items-center gap-2"><span className="text-[13px] font-bold text-primary">{cred.label}</span><StatusBadge value="active" /></div>
                <span className="text-[11px] text-[#6c757d]">Created {cred.created}</span>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <CopyField label="API Key / Client ID" value={cred.keyPrefix} />
                  <CopyField label="API Secret" value="" masked onReveal={secretOnce} />
                </div>
                <div className="mt-4 grid grid-cols-1 gap-x-[15px] md:grid-cols-2">
                  {[
                    [["Environment", env === "production" ? "Production" : "Sandbox"], ["Created by", cred.createdBy], ["Created", cred.createdAt]],
                    [["Last used", cred.lastUsed ?? "Never"], ["Last rotation", cred.created], ["Expires", cred.expires]],
                  ].map((col, i) => (
                    <div key={i}>
                      {col.map(([k, v]) => (
                        <div key={k} className="flex justify-between border-b border-[#f0f2f5] py-[9px] text-[11px]">
                          <span className="text-[#9299aa]">{k}</span>
                          <span className={cn("font-semibold text-[#4a546c]", k === "Last used" && cred.lastUsed && "text-[#28a745]")}>{v}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <hr className="my-4 border-black/10" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-[#6c757d]"><Icon name="fas fa-info-circle" className="mr-1" />Only the key prefix is stored; the secret is kept as a one-way hash.</div>
                  {canWrite && (
                    <div className="flex gap-1">
                      <Button variant="light" size="sm" onClick={() => setModal("rotate")}><Icon name="fas fa-sync-alt" />Rotate Secret</Button>
                      <Button variant="danger-outline" size="sm" className="rounded-[7px]" onClick={() => { setRevokeText(""); setModal("revoke"); }}><Icon name="fas fa-ban" />Revoke</Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      <Modal open={modal === "generate"} onClose={() => setModal(null)} title={<span>Generate API Credential<small className="block text-xs font-normal text-[#6c757d]">Create a new credential for {clientName}.</small></span>}>
        <form action={generate}>
          <input type="hidden" name="ownerType" value="client" />
          <input type="hidden" name="ownerId" value={clientId} />
          <Field name="label" label="Credential Name" className="mb-4"><Input id="label" name="label" defaultValue="Primary API Credential" required maxLength={120} /></Field>
          <div className="mb-4 grid grid-cols-1 gap-x-[15px] md:grid-cols-2">
            <Field name="environment" label="Environment">
              <select id="environment" name="environment" defaultValue={env} className="custom-select h-9 w-full rounded-[6px] border border-input text-[13px]">
                <option value="production">Production</option><option value="sandbox">Sandbox</option>
              </select>
            </Field>
            <Field name="expiresInDays" label="Expiration">
              <select id="expiresInDays" name="expiresInDays" defaultValue="0" className="custom-select h-9 w-full rounded-[6px] border border-input text-[13px]">
                <option value="0">Never</option><option value="30">30 Days</option><option value="90">90 Days</option><option value="180">180 Days</option><option value="365">1 Year</option>
              </select>
            </Field>
          </div>
          <Warning>The API secret will be shown once after generation. Copy it and store it securely.</Warning>
          <div className="flex justify-end gap-1">
            <Button type="button" variant="light" size="sm" onClick={() => setModal(null)}>Cancel</Button>
            <Button type="submit" size="sm" className="rounded-[7px]" disabled={generating}>{generating ? <Icon name="fas fa-spinner fa-spin" /> : <Icon name="fas fa-key" />}Generate</Button>
          </div>
        </form>
      </Modal>

      <Modal open={modal === "rotate"} onClose={() => setModal(null)} title={<span>Rotate API Secret<small className="block text-xs font-normal text-[#6c757d]">Generate a replacement secret.</small></span>}>
        <form action={rotate}>
          <Warning>Applications using the current secret may stop authenticating after it is revoked. Update the client integration immediately after rotation.</Warning>
          <Field name="keepOld" label="Current secret behavior" className="mb-4">
            <select id="keepOld" name="keepOld" defaultValue="24h" className="custom-select h-9 w-full rounded-[6px] border border-input text-[13px]">
              <option value="24h">Keep old secret active for 24 hours</option>
              <option value="now">Revoke old secret immediately</option>
              <option value="7d">Keep old secret active for 7 days</option>
            </select>
          </Field>
          <div className="flex justify-end gap-1">
            <Button type="button" variant="light" size="sm" onClick={() => setModal(null)}>Cancel</Button>
            <Button type="submit" size="sm" className="rounded-[7px]" disabled={rotating}>{rotating ? <Icon name="fas fa-spinner fa-spin" /> : <Icon name="fas fa-sync-alt" />}Rotate Secret</Button>
          </div>
        </form>
      </Modal>

      <Modal open={modal === "revoke"} onClose={() => setModal(null)} title="Revoke Credential">
        <Warning>Are you sure you want to revoke this API credential? Requests using this credential will no longer authenticate.</Warning>
        <Field name="revokeConfirm" label="Type REVOKE to confirm" className="mb-4">
          <Input id="revokeConfirm" value={revokeText} onChange={(e) => setRevokeText(e.target.value)} placeholder="REVOKE" autoComplete="off" />
        </Field>
        <div className="flex justify-end gap-1">
          <Button type="button" variant="light" size="sm" onClick={() => setModal(null)}>Cancel</Button>
          <Button type="button" variant="danger" size="sm" className="rounded-[7px]" disabled={revokeText !== "REVOKE" || revoking || !cred}
            onClick={() => startRevoke(async () => { await revokeCredential(cred!.id); toast.success("Credential revoked"); setModal(null); })}>
            {revoking ? <Icon name="fas fa-spinner fa-spin" /> : <Icon name="fas fa-ban" />}Revoke Credential
          </Button>
        </div>
      </Modal>

      {result && <SecretResult keyValue={result.key} secret={result.secret} onClose={() => setResult(null)} />}
    </>
  );
}

/* ---------------- IP Whitelist ---------------- */

export function IpWhitelist({ clientId, ips, canWrite }: { clientId: number; ips: { ip: string; description: string }[]; canWrite: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, add, adding] = useActionState(addClientIp.bind(null, clientId), undefined);
  const [removing, startRemove] = useTransition();

  useEffect(() => {
    if (state?.ok) { toast.success("IP address added"); setOpen(false); } // eslint-disable-line react-hooks/set-state-in-effect
    else if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <Card className="h-full">
      <CardHeader icon={<Icon name="fas fa-shield-alt" />} iconTone="green" title="IP Whitelist" description="Approved API request origins"
        actions={canWrite && <Button variant="light" size="sm" onClick={() => setOpen(true)}><Icon name="fas fa-plus" />Add IP</Button>} />
      <div className="p-5">
        {ips.length === 0 && <p className="text-xs text-[#8f97a9]">No IP restriction. Requests are accepted from any address.</p>}
        <ul>
          {ips.map(({ ip, description }) => (
            <li key={ip} className="flex items-center justify-between border-b border-[#f0f2f5] py-[11px] last:border-b-0">
              <div>
                <div className="text-xs font-semibold text-[#3f4962]">{ip}</div>
                {description && <div className="mt-0.5 text-[10px] text-[#9aa1b0]">{description}</div>}
              </div>
              {canWrite && (
                <button type="button" title="Remove IP" aria-label={`Remove ${ip}`} disabled={removing}
                  onClick={() => startRemove(async () => { await removeClientIp(clientId, ip); toast.success(`${ip} removed`); })}
                  className="inline-flex size-[29px] items-center justify-center rounded-[5px] border border-[#e1e3e7] bg-white hover:bg-[#f7f9fc] disabled:opacity-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/img/delete.png" alt="" width={12} />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add IP Address">
        <form action={add} key={JSON.stringify(state?.values ?? null)}>
          <Field name="ip" label="IP Address" required error={state?.fieldErrors?.ip} className="mb-4">
            <Input id="ip" name="ip" placeholder="203.0.113.10" required aria-invalid={!!state?.fieldErrors?.ip} defaultValue={state?.values?.ip} />
          </Field>
          <Field name="description" label="Description" className="mb-4">
            <Input id="description" name="description" placeholder="e.g. Production server" maxLength={120} defaultValue={state?.values?.description} />
          </Field>
          <div className="flex justify-end gap-1">
            <Button type="button" variant="light" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="rounded-[7px]" disabled={adding}>{adding && <Icon name="fas fa-spinner fa-spin" />}Add IP</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}

/* ---------------- Webhook Security ---------------- */

export function WebhookSecurity({ clientId, enabled, url, rotatedAt, canWrite }: { clientId: number; enabled: boolean; url: string | null; rotatedAt: string | null; canWrite: boolean }) {
  const [state, rotate, rotating] = useActionState<SecretState>(rotateWebhookSecret.bind(null, clientId), undefined);
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    if (state?.secret) setShown(state.secret); // eslint-disable-line react-hooks/set-state-in-effect
    else if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <Card className="mb-[10px]">
      <CardHeader icon={<Icon name="fas fa-paper-plane" />} iconTone="purple" title="Webhook Security" description="Verify callbacks delivered to the client"
        actions={<StatusBadge value={enabled ? "enabled" : "inactive"} label={enabled ? "Enabled" : "Disabled"} />} />
      <div className="p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7"><CopyField label="Webhook Endpoint" value={url ?? "No callback URL set"} /></div>
          <div className="lg:col-span-5">
            <CopyField label="Signing Secret" value="" masked onReveal={secretOnce} />
            <div className="mt-1 text-[10px] text-[#9aa1b0]">{rotatedAt ? `Last rotated ${rotatedAt}` : "No signing secret generated yet"}</div>
          </div>
        </div>
        {canWrite && (
          <form action={rotate} className="mt-4">
            <Button type="submit" variant="light" size="sm" disabled={rotating}>{rotating ? <Icon name="fas fa-spinner fa-spin" /> : <Icon name="fas fa-sync-alt" />}{rotatedAt ? "Rotate Signing Secret" : "Generate Signing Secret"}</Button>
          </form>
        )}
      </div>
      {shown && <SecretResult secret={shown} title="Signing Secret Generated" onClose={() => setShown(null)} />}
    </Card>
  );
}
