"use client";

/* Partner Inventory: Sync Now and the survey detail (targeting and quotas) */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import type { PartnerInventory } from "@/lib/partner-inventory";
import { queuePartnerSync } from "./actions";

export function SyncNowButton({ integrationId, name, busy }: { integrationId: number; name: string; busy: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Button type="button" size="sm" disabled={pending || busy} title={busy ? "A sync is already queued or running" : undefined}
      onClick={() => start(async () => {
        const r = await queuePartnerSync(integrationId);
        if (r?.error) toast.error(r.error);
        else { toast.success(`Sync queued for ${name}. The API service runs it within about 30 seconds.`); router.refresh(); }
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
