"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SessionDetail } from "@/lib/traffic";

type Tone = "danger" | "warning" | "info" | "success" | "neutral";
export const STATUS_TONE: Record<string, Tone> = { Complete: "success", Terminate: "neutral", "Quota Full": "warning", "Security Terminate": "danger", Dropout: "warning", "No Match": "neutral", "In Survey": "info", Pending: "danger" };
const sub = "text-[11px] text-[#8d95a7]";
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const when = (d: string) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" }) : "—");
const mins = (s: number | null) => (s == null ? "—" : `${(s / 60).toFixed(1)} min`);

/* one respondent session: the routing steps, then every survey attempt in it */
export function SessionView({ s, closeHref }: { s: SessionDetail; closeHref: string }) {
  const router = useRouter();
  const close = () => router.replace(closeHref, { scroll: false });
  return (
    <Modal open onClose={close} size="xl" icon={<Icon name="fas fa-user-clock" />} title={<span>Session <span className="font-mono">{s.session}</span></span>}
      footer={<><Link href={`/routing/history?session=${s.session}`} className="mr-auto inline-flex items-center text-xs font-semibold text-primary hover:text-gold"><Icon name="fas fa-route" className="mr-1" />Open in Routing History</Link>
        <Button type="button" variant="light" onClick={close}>Close</Button></>}>
      <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">{([["Supplier", `${s.supplier} (${s.supplierCode})`], ["Respondent Reference", s.respondent], ["Entry", `${when(s.entry)} UTC`], ["Market", `${s.country} • ${s.language} • ${s.device}`],
        ["Routing", `${s.outcome} in ${s.ms} ms`], ["Survey Attempts", String(s.transactions.length)]] as [string, string][]).map(([k, v]) => <div key={k} className="grid grid-cols-[140px_1fr]"><dt className="text-[#8d95a7]">{k}</dt><dd className="font-semibold text-primary">{v}</dd></div>)}</dl>

      <div className="mt-4 text-xs font-semibold text-primary">Routing Steps</div>
      <ol className="mt-1 space-y-1.5 text-xs">{s.steps.map((st, i) => <li key={i} className="grid grid-cols-[18px_110px_1fr] gap-2">
        <Icon name={st.res === "ok" ? "fas fa-check-circle text-[#2a9d88]" : st.res === "out" ? "fas fa-times-circle text-[#d9534f]" : "fas fa-circle text-[#adb5bd]"} className="mt-0.5" />
        <span className="font-semibold text-[#4b5468]">{st.stage}</span><span className="text-[#4b5468]">{st.text}{st.rule && <span className={`block ${sub}`}>{st.rule}</span>}</span></li>)}</ol>

      <div className="mt-4 text-xs font-semibold text-primary">Survey Attempts</div>
      <div className="mt-1 overflow-x-auto"><table className="w-full min-w-[820px] text-xs">
        <thead><tr className="bg-[#f7f9fc]">{["Transaction", "Survey", "Client Status", "HBG Status", "Supplier Status", "Entered Client", "LOI", "Reason"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
        <tbody>
          {s.transactions.map((t) => <tr key={t.code}>
            <td className={td}><Link href={`/traffic/transactions/${t.code}`} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{t.code}</Link><div className={sub}>attempt {t.attempt}</div></td>
            <td className={td}>{t.survey ? <>{t.survey}<div className={sub}>{t.client}</div></> : <span className={sub}>none</span>}</td>
            <td className={`${td} font-mono`}>{t.clientStatus || <span className={sub}>—</span>}</td>
            <td className={td}><Badge tone={STATUS_TONE[t.hbg] ?? "neutral"}>{t.hbg}</Badge>{t.exception && <div className="mt-1 text-[11px] text-[#d9534f]"><Icon name="fas fa-exclamation-triangle" className="mr-1" />{t.exception}</div>}</td>
            <td className={`${td} font-mono`}>{t.supplierStatus || <span className={sub}>not sent</span>}</td>
            <td className={`${td} whitespace-nowrap`}>{t.enteredClient ? when(t.enteredClient) : <span className={sub}>did not enter</span>}</td>
            <td className={td}>{mins(t.loi)}</td>
            <td className={`${td} max-w-[220px]`}>{t.reason || <span className={sub}>—</span>}{t.detail && <div className={sub}>{t.detail}</div>}</td>
          </tr>)}
          {!s.transactions.length && <tr><td colSpan={8} className={`${td} text-muted`}>No survey attempt. {s.outcome === "No Match" ? "No live survey matched this respondent; they were returned to the supplier." : ""}</td></tr>}
        </tbody>
      </table></div>
    </Modal>
  );
}
