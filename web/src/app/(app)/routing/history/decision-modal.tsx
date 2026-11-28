"use client";
import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supColor } from "@/config/allocation-policies";
import { OUTCOME_TONE } from "@/config/routing-history";

export type DecisionView = {
  id: number; sessionRef: string; txnRef: string; respondentRef: string; supplierId: number; supplier: string; country: string; language: string; device: string; outcome: string; finalStatus: string;
  surveyId: number | null; survey: string | null; loiMin: number | null; ms: number; at: string;
  steps: { stage: string; text: string; rule: string; res: string }[]; attempts: { surveyId: number; code: string; name: string; client: string; score: number; ok: boolean; text: string }[]; reasons: string[];
};
const Ctx = createContext<(id: number) => void>(() => {});
const stamp = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const RES: Record<string, string> = { ok: "fas fa-check-circle text-[#2a9d88]", out: "fas fa-times-circle text-[#d9534f]", skip: "fas fa-minus-circle text-[#adb5bd]" };

export function DecisionProvider({ rows, initial, children }: { rows: DecisionView[]; initial?: number; children: React.ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => { if (initial) setOpen(initial); }, [initial]);
  const d = rows.find((r) => r.id === open);
  return (
    <Ctx.Provider value={setOpen}>
      {children}
      {d && (
        <Modal open onClose={() => setOpen(null)} size="lg" icon={<Icon name="fas fa-route" />} title={<span className="flex flex-wrap items-center gap-2">Routing Decision <Badge tone={OUTCOME_TONE[d.outcome]}>{d.outcome}</Badge></span>}
          footer={<>
            {d.surveyId && <Link href={`/surveys/${d.surveyId}/performance`} className="mr-auto inline-flex items-center text-xs font-semibold text-primary hover:text-gold"><Icon name="fas fa-chart-line" className="mr-1" />Survey Performance</Link>}
            <Link href="/routing/rules" className={`${d.surveyId ? "" : "mr-auto "}inline-flex items-center text-xs font-semibold text-primary hover:text-gold`}><Icon name="fas fa-list-ol" className="mr-1" />Routing Rules</Link>
            <Button type="button" variant="light" onClick={() => setOpen(null)}>Close</Button>
          </>}>
          <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
            {([["Session", d.sessionRef], ["Transaction", d.txnRef], ["Supplier Respondent ID", d.respondentRef], ["Time", stamp(d.at)], ["Supplier", d.supplier], ["Market", `${d.country} • ${d.language} • ${d.device}`],
              ["Final Status", `${d.finalStatus}${d.survey ? ` on ${d.survey}` : ""}${d.loiMin ? ` (${d.loiMin} min)` : ""}`], ["Decision Time", `${d.ms} ms`]] as [string, string][])
              .map(([k, v]) => <div key={k} className="grid grid-cols-[160px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}
          </dl>
          <div className="mt-4 text-xs font-semibold text-primary">Decision Trace</div>
          <ol className="mt-1 space-y-1.5 text-xs">{d.steps.map((s, i) => (
            <li key={i} className="grid grid-cols-[18px_90px_1fr] gap-2"><Icon name={RES[s.res] ?? RES.skip} className="mt-0.5" /><span className="font-semibold text-[#4b5468]">{s.stage}</span>
              <span className="text-[#4b5468]">{s.text}{s.rule && <span className="ml-1 text-[11px] text-[#8d95a7]">({s.rule})</span>}</span></li>))}</ol>
          {d.attempts.length > 0 && <>
            <div className="mt-4 text-xs font-semibold text-primary">Survey Attempts</div>
            <table className="mt-1 w-full text-xs"><thead><tr className="bg-[#f7f9fc] text-[11px] text-[#7b8497]"><th className="px-2 py-1 text-left">#</th><th className="px-2 py-1 text-left">Survey</th><th className="px-2 py-1 text-left">Client</th><th className="px-2 py-1 text-right">Score</th><th className="px-2 py-1 text-left">Result</th></tr></thead>
              <tbody>{d.attempts.map((a, i) => <tr key={i} className="border-t border-[#eef1f5]"><td className="px-2 py-1">{i + 1}</td><td className="px-2 py-1"><Link href={`/surveys/${a.surveyId}`} className="font-semibold text-primary hover:text-gold">{a.code}</Link><div className="text-[11px] text-[#8d95a7]">{a.name}</div></td>
                <td className="px-2 py-1">{a.client}</td><td className="px-2 py-1 text-right">{a.score}</td><td className={`px-2 py-1 ${a.ok ? "text-[#1e7b34]" : "text-[#a3262f]"}`}>{a.text}</td></tr>)}</tbody></table>
          </>}
        </Modal>
      )}
    </Ctx.Provider>
  );
}

export function DecisionOpen({ id }: { id: number }) {
  const open = useContext(Ctx);
  return <button type="button" title="View decision" aria-label="View decision" onClick={() => open(id)} className="inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] hover:bg-[#f8f9fa]"><Image src="/img/eye.png" alt="" width={12} height={12} className="w-3" /></button>;
}
export function SupDot({ id }: { id: number }) {
  return <span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: supColor(id) }} />;
}
