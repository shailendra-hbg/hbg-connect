"use client";
import { createContext, useContext, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { RowMenu } from "@/components/row-menu";
import { addAdjustment, reviewTransaction } from "./actions";

export type TxnView = {
  id: number; code: string; at: string; month: string; surveyId: number; survey: string; surveyName: string; supplier: string; client: string; respondent: string; cpi: number; scpi: number;
  review: string; fault: string | null; reason: string | null; revenue: number; cost: number; adjRev: number; adjCost: number; recon: string; reconCode: string | null;
  invoice: string; invoiceNo: string | null; pay: string; payCode: string | null; paidOn: string | null; adjustments: { side: string; amount: number; reason: string; at: string; by: string }[];
};
type Decision = "Approved" | "Rejected";
const Ctx = createContext<{ view: (t: TxnView) => void; adjust: (t: TxnView) => void; review: (t: TxnView, d: Decision) => void; canAdjust: boolean }>({ view: () => {}, adjust: () => {}, review: () => {}, canAdjust: false });
/* once a month's record has a client file or is closed, it is settled on the Reconciliation screen */
const reviewable = (t: TxnView) => t.review === "Pending" && (t.recon === "In Field" || t.recon === "Open");
const money = (v: number) => `${v < 0 ? "−" : ""}$${Math.abs(v).toFixed(2)}`;
const when = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function TxnProvider({ canAdjust, children }: { canAdjust: boolean; children: React.ReactNode }) {
  const [view, setView] = useState<TxnView | null>(null);
  const [adj, setAdj] = useState<TxnView | null>(null);
  const [rev, setRev] = useState<{ t: TxnView; d: Decision } | null>(null);
  const review = (t: TxnView, d: Decision) => { setView(null); setRev({ t, d }); };
  return (
    <Ctx.Provider value={{ view: setView, adjust: setAdj, review, canAdjust }}>
      {children}
      {view && <DetailDialog t={view} canAdjust={canAdjust} onClose={() => setView(null)} onAdjust={() => { const t = view; setView(null); setAdj(t); }} onReview={(d) => review(view, d)} />}
      {rev && <ReviewDialog t={rev.t} decision={rev.d} onClose={() => setRev(null)} />}
      {adj && <AdjustDialog t={adj} onClose={() => setAdj(null)} />}
    </Ctx.Provider>
  );
}
export function TxnOpen({ t, children }: { t: TxnView; children: React.ReactNode }) {
  const { view } = useContext(Ctx);
  return <button type="button" onClick={() => view(t)} className="text-left font-mono text-[11px] font-semibold text-primary hover:text-gold">{children}</button>;
}
export function TxnMenu({ t }: { t: TxnView }) {
  const { view, adjust, review, canAdjust } = useContext(Ctx);
  const pendingReview = canAdjust && reviewable(t);
  return <RowMenu items={[]} actions={[{ label: "View Transaction", icon: "fas fa-eye", onClick: () => view(t) },
    ...(pendingReview ? [{ label: "Approve", icon: "fas fa-check", onClick: () => review(t, "Approved") }, { label: "Reject", icon: "fas fa-times", onClick: () => review(t, "Rejected") }] : []), ...(canAdjust ? [{ label: "Add Adjustment", icon: "fas fa-sliders-h", onClick: () => adjust(t) }] : [])]} />;
}

function DetailDialog({ t, canAdjust, onClose, onAdjust, onReview }: { t: TxnView; canAdjust: boolean; onClose: () => void; onAdjust: () => void; onReview: (d: Decision) => void }) {
  const steps: [string, string, boolean][] = [
    ["Completed", when(t.at), true],
    ["Client review", t.review === "Pending" ? "Waiting for the client" : `${t.review}${t.reason ? `: ${t.reason}` : ""}`, t.review !== "Pending"],
    ["Reconciliation", t.recon, t.recon === "Reconciled"],
    ["Invoice", t.invoiceNo ? `${t.invoiceNo} • ${t.invoice}` : t.invoice, t.invoice === "Paid"],
    ["Supplier payment", t.payCode ? `${t.payCode} • ${t.pay}${t.paidOn ? ` on ${t.paidOn}` : ""}` : t.pay, t.pay === "Paid"],
  ];
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-receipt" />} title={<span>Transaction <span className="font-mono">{t.code}</span> • {t.survey}</span>}
      footer={<>{t.reconCode && <Link href={`/finance/reconciliation?record=${t.reconCode}`} className="mr-auto inline-flex items-center text-xs font-semibold text-primary hover:text-gold"><Icon name="fas fa-balance-scale" className="mr-1" />Open Reconciliation</Link>}
        <Button type="button" variant="light" onClick={onClose}>Close</Button>{canAdjust && <Button type="button" variant={reviewable(t) ? "light" : undefined} onClick={onAdjust}>Add Adjustment</Button>}
        {canAdjust && reviewable(t) && <><Button type="button" variant="light" onClick={() => onReview("Rejected")}>Reject</Button><Button type="button" onClick={() => onReview("Approved")}>Approve</Button></>}</>}>
      <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{([["Survey", `${t.survey} • ${t.surveyName}`], ["Client", t.client], ["Supplier", t.supplier], ["Respondent", t.respondent]] as [string, string][])
        .map(([k, v]) => <div key={k} className="grid grid-cols-[90px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>
      <div className="mt-4 text-xs font-semibold text-primary">Money</div>
      <table className="mt-1 w-full max-w-md text-xs"><tbody>
        <tr><td className="py-0.5">Client CPI</td><td className="py-0.5 text-right">{money(t.cpi)}</td></tr>
        <tr><td className="py-0.5">Billable</td><td className="py-0.5 text-right">{t.review === "Approved" ? "Yes" : t.review === "Pending" ? "Expected" : "No"}</td></tr>
        {t.adjRev !== 0 && <tr><td className="py-0.5">Revenue adjustments</td><td className="py-0.5 text-right">{money(t.adjRev)}</td></tr>}
        <tr className="font-semibold"><td className="py-0.5">Revenue</td><td className="py-0.5 text-right">{money(t.revenue)}</td></tr>
        <tr><td className="pt-2">Supplier CPI</td><td className="pt-2 text-right">{money(t.scpi)}</td></tr>
        <tr><td className="py-0.5">Payable</td><td className="py-0.5 text-right">{t.review === "Rejected" && t.fault === "supplier" ? "No, supplier fault" : "Yes"}</td></tr>
        {t.adjCost !== 0 && <tr><td className="py-0.5">Cost adjustments</td><td className="py-0.5 text-right">{money(t.adjCost)}</td></tr>}
        <tr className="font-semibold"><td className="py-0.5">Cost</td><td className="py-0.5 text-right">{money(t.cost)}</td></tr>
        <tr className="border-t border-[#dce3eb] font-semibold"><td className="py-1">Margin</td><td className={`py-1 text-right ${t.revenue - t.cost < 0 ? "text-[#d9534f]" : ""}`}>{money(t.revenue - t.cost)}</td></tr>
      </tbody></table>
      <div className="mt-4 text-xs font-semibold text-primary">Timeline</div>
      <ol className="mt-1 space-y-1.5 text-xs">{steps.map(([k, v, done]) => <li key={k} className="grid grid-cols-[18px_120px_1fr] gap-2"><Icon name={done ? "fas fa-check-circle text-[#2a9d88]" : "far fa-circle text-[#adb5bd]"} className="mt-0.5" /><span className="font-semibold text-[#4b5468]">{k}</span><span className="text-[#4b5468]">{v}</span></li>)}</ol>
      {t.adjustments.length > 0 && <>
        <div className="mt-4 text-xs font-semibold text-primary">Adjustments</div>
        <ul className="mt-1 space-y-1 text-xs">{t.adjustments.map((a, i) => <li key={i}><Badge tone={a.side === "rev" ? "info" : "warning"}>{a.side === "rev" ? "Revenue" : "Cost"} {money(a.amount)}</Badge> <span className="text-[#4b5468]">{a.reason}</span> <span className="text-[11px] text-[#8d95a7]">{a.by} • {when(a.at)}</span></li>)}</ul>
      </>}
    </Modal>
  );
}

function AdjustDialog({ t, onClose }: { t: TxnView; onClose: () => void }) {
  const [side, setSide] = useState<"rev" | "cost">("rev"), [amount, setAmount] = useState("");
  const [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const n = Number(amount), bad = !amount || !Number.isFinite(n) || n === 0;
  const go = () => { setTried(true); if (bad || !reason.trim()) return; start(async () => { const r = await addAdjustment(t.id, side, n, reason); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } }); };
  return (
    <Modal open onClose={onClose} title="Add Adjustment" footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={go}>Save Adjustment</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{t.code} • {t.survey} • {t.supplier}</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><Label htmlFor="aSide">Adjust</Label><Select id="aSide" value={side} onChange={(e) => setSide(e.target.value as "rev" | "cost")}><option value="rev">Client revenue</option><option value="cost">Supplier cost</option></Select></div>
        <div><Label htmlFor="aAmt">Amount * ($)</Label><Input id="aAmt" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={tried && bad ? "border-[#dc3545]" : ""} />
          <p className={`mt-1 text-[11px] ${tried && bad ? "text-[#dc3545]" : "text-[#8d95a7]"}`}>{tried && bad ? "Enter an amount other than 0, for example -1.10 or 0.55." : "Use a minus sign to reduce."}</p></div>
      </div>
      <div className="mt-3"><Label htmlFor="aReason">Reason *</Label><Textarea id="aReason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
        {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>
    </Modal>
  );
}

function ReviewDialog({ t, decision, onClose }: { t: TxnView; decision: Decision; onClose: () => void }) {
  const reject = decision === "Rejected";
  const [fault, setFault] = useState<"supplier" | "other">("supplier"), [reason, setReason] = useState(""), [tried, setTried] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const go = () => { setTried(true); if (reject && !reason.trim()) return; start(async () => { const r = await reviewTransaction(t.id, decision, reject ? fault : null, reason); if (r.error) toast.error(r.error); else { toast.success(r.message); onClose(); router.refresh(); } }); };
  return (
    <Modal open onClose={onClose} title={reject ? "Reject Complete" : "Approve Complete"} footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={pending} onClick={go}>{reject ? "Reject" : "Approve"}</Button></>}>
      <div className="text-[11px] text-[#8d95a7]">{t.code} • {t.survey} • {t.supplier}</div>
      <p className="mt-2 text-xs text-[#4b5468]">{reject
        ? "The client will not be billed for this complete. If it is the supplier's fault, the supplier is not paid either. This cannot be undone."
        : `The client accepted this complete: ${money(t.cpi)} becomes billable revenue. This cannot be undone.`}</p>
      {reject && <>
        <div className="mt-3"><Label htmlFor="rFault">Fault</Label><Select id="rFault" value={fault} onChange={(e) => setFault(e.target.value as "supplier" | "other")}><option value="supplier">Supplier quality (supplier is not paid)</option><option value="other">Other (supplier is still paid)</option></Select></div>
        <div className="mt-3"><Label htmlFor="rReason">Reason *</Label><Input id="rReason" maxLength={60} value={reason} onChange={(e) => setReason(e.target.value)} className={tried && !reason.trim() ? "border-[#dc3545]" : ""} />
          {tried && !reason.trim() && <p className="mt-1 text-[11px] text-[#dc3545]">Add a reason.</p>}</div>
      </>}
    </Modal>
  );
}
