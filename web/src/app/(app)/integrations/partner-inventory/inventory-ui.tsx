"use client";

/* Partner Inventory: Sync Now, the survey detail (suppliers, targeting and quotas) and Live Test Entry */

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Input, Label, Select } from "@/components/ui/form";
import type { PartnerInventory } from "@/lib/partner-inventory";
import { createTestEntry, queuePartnerSync } from "./actions";

/* one button: syncs the partners the filter shows */
export function SyncNowButton({ partners, busy }: { partners: { id: number; name: string }[]; busy: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const names = partners.map((p) => p.name).join(", ");
  return (
    <Button type="button" size="sm" disabled={pending || busy || !partners.length} title={busy ? "A sync is already queued or running" : `Sync ${names}`}
      onClick={() => start(async () => {
        const results = await Promise.all(partners.map((p) => queuePartnerSync(p.id)));
        const error = results.find((r) => r?.error)?.error;
        if (error) toast.error(error);
        else toast.success(`Sync queued for ${names}. The API service runs it within about 30 seconds.`);
        router.refresh();
      })}>
      <Icon name={pending ? "fas fa-spinner fa-spin" : "fas fa-sync-alt"} className="mr-1" />{busy ? "Sync Queued" : "Sync Now"}
    </Button>
  );
}

type Survey = PartnerInventory["list"][number];

export function SurveyDetailButton({ s }: { s: Survey }) {
  const [open, setOpen] = useState(false);
  const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]", td = "border-t border-[#eef1f5] px-3 py-2 align-top";
  return <>
    <button type="button" className="text-[11px] font-semibold text-primary hover:text-gold" onClick={() => setOpen(true)}>View</button>
    {open && <Modal open onClose={() => setOpen(false)} title={`${s.name} (${s.externalId})`} icon={<Icon name="fas fa-poll" />} size="lg">
      <div className="space-y-4 text-xs">
        <div>
          <div className="mb-1 font-semibold text-[#3a4256]">Suppliers</div>
          <table className="w-full"><thead><tr className="bg-[#f7f9fc]">{["Supplier", "Respondents", "Complete", "Terminate", "Quota Full", "Other"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
            <tbody>{s.suppliers.map((u) => <tr key={u.code}><td className={td}><div className="font-semibold">{u.name}</div><div className="text-[11px] text-[#8d95a7]">{u.code}</div></td>
              <td className={td}>{u.sent}</td><td className={td}>{u.complete}</td><td className={td}>{u.terminate}</td><td className={td}>{u.quotaFull}</td><td className={td}>{u.other}</td></tr>)}
              {!s.suppliers.length && <tr><td colSpan={6} className="py-4 text-center text-muted">No supplier has sent respondents to this study yet.</td></tr>}</tbody></table>
        </div>
        <div>
          <div className="mb-1 font-semibold text-[#3a4256]">Targeting</div>
          <table className="w-full"><thead><tr className="bg-[#f7f9fc]"><th className={th}>Question</th><th className={th}>Allowed answers</th></tr></thead>
            <tbody>{s.targeting.map((q) => <tr key={q.key}><td className={td}><div className="font-semibold">{q.key}</div><div className="text-[11px] text-[#8d95a7]">{q.text}</div></td><td className={td}>{q.answers || "Any"}</td></tr>)}
              {!s.targeting.length && <tr><td colSpan={2} className="py-4 text-center text-muted">No targeting received yet.</td></tr>}</tbody></table>
        </div>
        <div>
          <div className="mb-1 font-semibold text-[#3a4256]">Quotas</div>
          <table className="w-full"><thead><tr className="bg-[#f7f9fc]">{["Quota", "Target", "Completes", "Remaining", "Status"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
            <tbody>{s.quotas.map((q) => <tr key={q.name}><td className={td}>{q.name}</td><td className={td}>{q.target}</td><td className={td}>{q.completes}</td><td className={td}>{q.remaining}</td>
              <td className={td}><span className={q.open ? "text-[#2a9d88]" : "font-semibold text-[#d9534f]"}>{q.open ? "Open" : "Closed"}</span></td></tr>)}
              {!s.quotas.length && <tr><td colSpan={5} className="py-4 text-center text-muted">This survey has no quotas; only the overall target applies.</td></tr>}</tbody></table>
        </div>
      </div>
    </Modal>}
  </>;
}

type Opt = { value: string; label: string };

/* Live Test: pick a supplier and a respondent profile, get a one-time entry link, and walk it through */
type TestProps = { suppliers: Opt[]; countries: string[]; surveys: { id: number; name: string; country: string | null }[] };

export function TestEntryButton(props: TestProps) {
  const [open, setOpen] = useState(false);
  return <>
    <Button type="button" size="sm" variant="light" onClick={() => setOpen(true)}><Icon name="fas fa-vial" className="mr-1" />Test Entry</Button>
    {open && <Modal open onClose={() => setOpen(false)} title="Live Test Entry" icon={<Icon name="fas fa-vial" />} size="md">
      <TestEntryForm {...props} close={() => setOpen(false)} />
    </Modal>}
  </>;
}

/* mounted fresh each time the modal opens, so a used link never shows again */
function TestEntryForm({ suppliers, countries, surveys, close }: TestProps & { close: () => void }) {
  const [country, setCountry] = useState(countries[0] ?? "");
  const [state, action, pending] = useActionState(createTestEntry, undefined);
  const router = useRouter();
  useEffect(() => {
    if (state?.error) toast.error(state.error);
    else if (state?.url) router.refresh();
  }, [state, router]);
  const lbl = "text-[11px] font-semibold text-[#7b8497]";
  return (
      <form action={action} className="space-y-3 p-4 text-xs">
        <p className="text-[#606980]">Sends a test respondent through the real security checks and routing. It earns and costs nothing and is never sent to the supplier. The link works once, for 30 minutes.</p>
        <div><Label htmlFor="t-sup">Supplier</Label><Select id="t-sup" name="supplierId" required defaultValue={suppliers[0]?.value}>{suppliers.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</Select></div>
        <div className="grid grid-cols-2 gap-2.5">
          <div><Label htmlFor="t-cc">Country</Label><Select id="t-cc" name="country" value={country} onChange={(e) => setCountry(e.target.value)}>{countries.map((c) => <option key={c}>{c}</option>)}</Select></div>
          <div><Label htmlFor="t-age">Age</Label><Input id="t-age" name="age" type="number" min={13} max={99} defaultValue={35} /></div>
          <div><Label htmlFor="t-g">Gender</Label><Select id="t-g" name="gender" defaultValue="Female"><option value="">Not sent</option><option>Male</option><option>Female</option></Select></div>
          <div><Label htmlFor="t-d">Device</Label><Select id="t-d" name="device" defaultValue="Desktop"><option>Desktop</option><option>Mobile</option><option>Tablet</option></Select></div>
          <div><Label htmlFor="t-zip">Postal Code</Label><Input id="t-zip" name="zip" maxLength={12} defaultValue="10001" /></div>
        </div>
        <div><Label htmlFor="t-s">Survey</Label><Select id="t-s" name="survey" defaultValue=""><option value="">Best match (let routing choose)</option>
          {surveys.filter((s) => s.country === country).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></div>
        {state?.url && <div className="rounded-[7px] border border-[#cdebd9] bg-[#f1faf5] p-2.5">
          <div className="mb-1 font-semibold text-[#18a660]">Test link ready</div>
          <code className="block break-all text-[11px] text-[#39435d]">{state.url}</code>
        </div>}
        <div className="flex justify-end gap-1 border-t border-[#e9ecef] pt-3">
          <Button type="button" variant="light" size="sm" onClick={close}>Close</Button>
          {state?.url
            ? <Button type="button" size="sm" onClick={() => { window.open(state.url, "_blank", "noopener"); close(); }}><Icon name="fas fa-external-link-alt" />Open as Respondent</Button>
            : <Button type="submit" size="sm" disabled={pending || !suppliers.length || !countries.length}>{pending && <Icon name="fas fa-spinner fa-spin" />}Create Test Link</Button>}
        </div>
        <p className={lbl}>Then open Recent Test Entries on this page to follow the journey.</p>
      </form>
  );
}
