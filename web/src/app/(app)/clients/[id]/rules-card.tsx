"use client";

/* PRD 11.5: Redirect Rules and Quality Requirements card on the client page, edited in a modal */

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Card, CardHeader } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Input, Label, Switch, Textarea, Select } from "@/components/ui/form";
import { REDIRECT_KEYS, REJECTION_POLICIES, DEFAULT_QUALITY, type QualityRequirements, type RedirectRules } from "@/config/client-rules";
import { updateClientRules } from "../actions";

const lbl = "text-[11px] font-semibold text-[#7b8497]";

export function RulesCard({ clientId, redirects, quality, canEdit }: { clientId: number; redirects: RedirectRules | null; quality: Partial<QualityRequirements> | null; canEdit: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateClientRules.bind(null, clientId), undefined);
  const r = redirects ?? {}, q: QualityRequirements = { ...DEFAULT_QUALITY, ...(quality ?? {}) };

  useEffect(() => {
    if (state?.ok) { toast.success("Rules saved"); setOpen(false); } // eslint-disable-line react-hooks/set-state-in-effect
    else if (state?.error) toast.error(state.error);
  }, [state]);

  const facts: [string, string][] = [["Max client rejection", `${q.maxRejectionPct}%`], ["Min supplier quality", String(q.minSupplierQuality)], ["VPN / proxy", q.blockVpn ? "Blocked" : "Allowed"],
    ["Duplicate window", q.dedupeDays ? `${q.dedupeDays} days` : "Off"], ["Speeder threshold", `${q.speederPct}% of median LOI`]];

  return (
    <Card className="mb-4">
      <CardHeader icon={<Icon name="fas fa-directions" />} title="Redirect Rules & Quality Requirements" description="Where respondents are sent back to, and the quality bar this client expects"
        actions={canEdit && <Button variant="light" size="sm" onClick={() => setOpen(true)}><Icon name="far fa-edit" />Edit</Button>} />
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 p-5 lg:grid-cols-2">
        <div>
          <div className={`${lbl} mb-2`}>REDIRECT URLS</div>
          {REDIRECT_KEYS.map(([k, l]) => <div key={k} className="flex gap-3 border-b border-[#eef1f5] py-1.5 text-xs last:border-0">
            <span className="w-[90px] shrink-0 font-semibold text-heading">{l}</span><span className="min-w-0 break-all font-mono text-[11px] text-[#606980]">{r[k] || <span className="font-sans text-[#8d95a7]">Not set</span>}</span></div>)}
        </div>
        <div>
          <div className={`${lbl} mb-2`}>QUALITY REQUIREMENTS</div>
          {facts.map(([k, v]) => <div key={k} className="flex justify-between border-b border-[#eef1f5] py-1.5 text-xs"><span className="text-[#606980]">{k}</span><span className="font-semibold text-heading">{v}</span></div>)}
          {[["Rejection policy", q.rejectionPolicy], ["Security notes", q.securityNotes], ["Restrictions", q.restrictions]].filter(([, v]) => v).map(([k, v]) =>
            <div key={k} className="mt-2 text-xs"><span className="font-semibold text-heading">{k}:</span> <span className="text-[#606980]">{v}</span></div>)}
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} size="lg" title="Edit Redirect Rules & Quality Requirements" icon={<Icon name="fas fa-directions" />}>
        <form action={action}>
          <div className="grid gap-4 p-4 md:grid-cols-2">
            <div className="space-y-2.5">
              <div className={lbl}>REDIRECT URLS <span className="font-normal">({"{rid}"} is replaced with the respondent ID)</span></div>
              {REDIRECT_KEYS.map(([k, l]) => <div key={k}><Label htmlFor={`r_${k}`}>{l}</Label><Input id={`r_${k}`} name={`r_${k}`} defaultValue={r[k] ?? ""} placeholder="https://" /></div>)}
            </div>
            <div className="space-y-2.5">
              <div className={lbl}>QUALITY REQUIREMENTS</div>
              <div className="grid grid-cols-2 gap-2.5">
                <div><Label htmlFor="maxRejectionPct">Max rejection %</Label><Input id="maxRejectionPct" name="maxRejectionPct" type="number" min={0} max={100} step="0.1" defaultValue={q.maxRejectionPct} /></div>
                <div><Label htmlFor="minSupplierQuality">Min supplier quality</Label><Input id="minSupplierQuality" name="minSupplierQuality" type="number" min={0} max={100} defaultValue={q.minSupplierQuality} /></div>
                <div><Label htmlFor="dedupeDays">Duplicate window (days)</Label><Input id="dedupeDays" name="dedupeDays" type="number" min={0} max={365} defaultValue={q.dedupeDays} /></div>
                <div><Label htmlFor="speederPct">Speeder % of median LOI</Label><Input id="speederPct" name="speederPct" type="number" min={0} max={100} defaultValue={q.speederPct} /></div>
              </div>
              <Switch name="blockVpn" defaultChecked={q.blockVpn} label="Block VPN and proxy traffic" />
              <div><Label htmlFor="rejectionPolicy">Rejection policy</Label>
                <Select id="rejectionPolicy" name="rejectionPolicy" defaultValue={q.rejectionPolicy}>{[...new Set([...REJECTION_POLICIES, q.rejectionPolicy])].filter(Boolean).map((p) => <option key={p}>{p}</option>)}</Select></div>
              <div><Label htmlFor="securityNotes">Security notes</Label><Textarea id="securityNotes" name="securityNotes" defaultValue={q.securityNotes} maxLength={1000} rows={2} /></div>
              <div><Label htmlFor="restrictions">Restrictions</Label><Textarea id="restrictions" name="restrictions" defaultValue={q.restrictions} maxLength={1000} rows={2} /></div>
            </div>
          </div>
          <div className="flex justify-end gap-1 border-t border-[#e9ecef] p-4">
            <Button type="button" variant="light" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}Save Rules</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
