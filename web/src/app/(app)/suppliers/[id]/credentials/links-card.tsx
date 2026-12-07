"use client";

/* Respondent Links card on the supplier API Configuration page: the entry link the supplier uses, where its
   respondents are sent back, the postback it receives, and signed entry links. */

import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Card, CardHeader } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Input, Label, Switch } from "@/components/ui/form";
import { POSTBACK_TOKENS, REDIRECT_TOKENS, SUPPLIER_REDIRECT_KEYS, type SupplierLinks } from "@/config/supplier-links";
import { rotateEntrySecret, updateSupplierLinks } from "./links-actions";

const lbl = "text-[11px] font-semibold text-[#7b8497]";
const row = "flex gap-3 border-b border-[#eef1f5] py-1.5 text-xs last:border-0";
const val = "min-w-0 break-all font-mono text-[11px] text-[#606980]";
const notSet = <span className="font-sans text-[#8d95a7]">Not set: the respondent sees the HBG thank-you page</span>;

export function LinksCard({ supplierId, code, entryBase, links, canEdit }: { supplierId: number; code: string; entryBase: string; links: SupplierLinks; canEdit: boolean }) {
  const [open, setOpen] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const [rotating, startRotate] = useTransition();
  const [state, action, pending] = useActionState(updateSupplierLinks.bind(null, supplierId), undefined);
  const entry = `${entryBase}/entry?sup=${code}&rid={RESPONDENT_ID}&country={CC}&age={AGE}&gender={GENDER}&zip={POSTAL_CODE}&dob={YYYY-MM-DD}`;

  useEffect(() => {
    if (state?.ok) { toast.success("Respondent links saved"); setOpen(false); } // eslint-disable-line react-hooks/set-state-in-effect
    else if (state?.error) toast.error(state.error);
  }, [state]);

  const rotate = () => startRotate(async () => {
    if (links.hasSecret && !confirm("The current secret stops working at once. Links the supplier signs with it will be rejected. Continue?")) return;
    const r = await rotateEntrySecret(supplierId);
    if (r.error) toast.error(r.error); else setSecret(r.secret ?? null);
  });

  return (
    <Card className="mb-4">
      <CardHeader icon={<Icon name="fas fa-route" />} iconTone="green" title="Respondent Links" description="How this supplier sends respondents to HBG, and how they and the outcome come back"
        actions={canEdit && <Button variant="light" size="sm" onClick={() => setOpen(true)}><Icon name="far fa-edit" />Edit</Button>} />
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 lg:grid-cols-2">
        <div>
          <div className={`${lbl} mb-2`}>ENTRY LINK <span className="font-normal">(give this to the supplier)</span></div>
          <div className="rounded-[7px] border border-[#e1e7ed] bg-[#f8fafc] p-2.5 font-mono text-[11px] break-all text-[#39435d]">{entry}{links.requireSigned && "&sig={HMAC}"}</div>
          <div className="mt-3 flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-semibold text-heading">Signed entry links</div>
              <div className="text-[#606980]">{links.requireSigned ? "Required: unsigned or tampered links are blocked as security terminates." : links.hasSecret ? "Secret issued, but signing is not required yet." : "Off: anyone with the link format can send traffic."}</div>
            </div>
            {canEdit && <Button variant="light" size="sm" onClick={rotate} disabled={rotating}>{rotating ? <Icon name="fas fa-spinner fa-spin" /> : <Icon name="fas fa-key" />}{links.hasSecret ? "Rotate Secret" : "Generate Secret"}</Button>}
          </div>
          <p className="mt-2 text-[11px] text-[#8d95a7]">Signature: HMAC-SHA256 (hex) of the full link ending in <code>&amp;sig=</code>, with the secret as key, appended after <code>sig=</code>.</p>
        </div>
        <div>
          <div className={`${lbl} mb-2`}>REDIRECT URLS <span className="font-normal">({REDIRECT_TOKENS} is replaced)</span></div>
          {SUPPLIER_REDIRECT_KEYS.map(([k, l]) => <div key={k} className={row}><span className="w-[80px] shrink-0 font-semibold text-heading">{l}</span><span className={val}>{links.redirects[k] || notSet}</span></div>)}
          <div className={`${lbl} mb-2 mt-4`}>POSTBACK URL <span className="font-normal">({POSTBACK_TOKENS})</span></div>
          <div className={val}>{links.postbackUrl || <span className="font-sans text-[#8d95a7]">Not set: no postback is sent</span>}</div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} size="lg" title="Edit Respondent Links" icon={<Icon name="fas fa-route" />}>
        <form action={action}>
          <div className="grid gap-4 p-4 md:grid-cols-2">
            <div className="space-y-2.5">
              <div className={lbl}>REDIRECT URLS <span className="font-normal">({REDIRECT_TOKENS} is replaced with the supplier&apos;s respondent ID)</span></div>
              {SUPPLIER_REDIRECT_KEYS.map(([k, l]) => <div key={k}><Label htmlFor={`l_${k}`}>{l}</Label><Input id={`l_${k}`} name={`l_${k}`} defaultValue={links.redirects[k] ?? ""} placeholder="https://" /></div>)}
            </div>
            <div className="space-y-2.5">
              <div className={lbl}>POSTBACK</div>
              <div><Label htmlFor="l_postback">Postback URL</Label><Input id="l_postback" name="l_postback" defaultValue={links.postbackUrl} placeholder="https://" />
                <p className="mt-1 text-[11px] text-[#8d95a7]">Called server to server when a respondent finishes. Placeholders: {POSTBACK_TOKENS}.</p></div>
              <div className={`${lbl} pt-2`}>SECURITY</div>
              <Switch name="requireSigned" defaultChecked={links.requireSigned} label="Require signed entry links" />
              {!links.hasSecret && <p className="text-[11px] text-[#d9534f]">Generate a signing secret first.</p>}
            </div>
          </div>
          <div className="flex justify-end gap-1 border-t border-[#e9ecef] p-4">
            <Button type="button" variant="light" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}Save Links</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!secret} onClose={() => setSecret(null)} title="New Signing Secret" icon={<Icon name="fas fa-key" />}>
        <div className="space-y-3 p-4 text-xs">
          <p className="text-[#606980]">Share this secret with the supplier over a secure channel. It is shown only this once.</p>
          <div className="flex items-center gap-2 rounded-[7px] border border-[#e1e7ed] bg-[#f8fafc] p-2.5">
            <code className="min-w-0 flex-1 break-all text-[#39435d]">{secret}</code>
            <Button type="button" variant="light" size="sm" onClick={() => { navigator.clipboard?.writeText(secret ?? ""); toast.success("Copied"); }}><Icon name="far fa-copy" />Copy</Button>
          </div>
        </div>
        <div className="flex justify-end border-t border-[#e9ecef] p-4"><Button size="sm" onClick={() => setSecret(null)}>Done</Button></div>
      </Modal>
    </Card>
  );
}
