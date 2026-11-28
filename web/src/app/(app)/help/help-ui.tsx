"use client";
import { createContext, useContext, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { RowMenu } from "@/components/row-menu";
import { ARTICLES, AUDIENCES, CATEGORIES, CATEGORY_TEAM, ESCALATE, FAQS, FILE_TYPES, MAX_FILE, PRIORITIES, REF_RE, RELEASES, TEAMS, TICKET_CATS, TICKET_STATUSES, type Article } from "@/config/help";
import { replyTicket, setTicketStatus, voteArticle } from "./actions";
import type { HelpData } from "@/lib/help";

type Ticket = HelpData["tickets"][number];
type Tone = "danger" | "warning" | "info" | "success" | "neutral";
const TSTATE: Record<string, Tone> = { Open: "info", "In progress": "warning", "Waiting on you": "danger", Resolved: "neutral" };
const PRI: Record<string, Tone> = { P1: "danger", P2: "warning", P3: "info", P4: "neutral" };
const CSTATE: Record<string, Tone> = { Operational: "success", Degraded: "warning", Outage: "danger", Disabled: "neutral", Maintenance: "info" };
const th = "px-3 py-2 text-left text-[11px] font-semibold text-[#7b8497]";
const td = "border-t border-[#eef1f5] px-3 py-2 align-top";
const sub = "text-[11px] text-[#8d95a7]";
const day = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const when = (d: string) => `${day(d)}, ${d.slice(11, 16)}`;

type Ctx = { article: (id: string) => void; ticket: (code: string) => void; raise: (pre?: { subject?: string; desc?: string; cat?: string; ref?: string }) => void };
const C = createContext<Ctx>({ article: () => {}, ticket: () => {}, raise: () => {} });
export function RaiseButton() { const { raise } = useContext(C); return <Button type="button" size="sm" onClick={() => raise()}><Icon name="fas fa-ticket-alt" className="mr-1" />Raise a Ticket</Button>; }

export function HelpProvider({ data, initial, children }: { data: HelpData; initial: { article?: string; ticket?: string; raise?: boolean }; children: React.ReactNode }) {
  const [art, setArt] = useState<string | null>(null), [tkt, setTkt] = useState<string | null>(null), [raise, setRaise] = useState<{ subject?: string; desc?: string; cat?: string; ref?: string } | null>(null);
  useEffect(() => { if (initial.article) setArt(initial.article); if (initial.ticket) setTkt(initial.ticket); if (initial.raise) setRaise({}); }, [initial.article, initial.ticket, initial.raise]);
  const a = art ? ARTICLES.find((x) => x.id === art) : null, t = tkt ? data.tickets.find((x) => x.code === tkt) : null;
  return (
    <C.Provider value={{ article: setArt, ticket: setTkt, raise: (p) => setRaise(p ?? {}) }}>
      {children}
      {a && <ArticleView a={a} fb={data.feedback[a.id]} onClose={() => setArt(null)} onTicket={() => { setArt(null); setRaise({ desc: `I read ${a.id} (${a.title}) and still need help: ` }); }} />}
      {t && <TicketView t={t} onClose={() => setTkt(null)} />}
      {raise && <NewTicket pre={raise} onClose={() => setRaise(null)} onDone={(code) => { setRaise(null); setTkt(code); }} />}
    </C.Provider>
  );
}

/* ---------- Knowledge Hub ---------- */
export function KnowledgeHub({ q0 }: { q0: string }) {
  const { article } = useContext(C);
  const [q, setQ] = useState(q0), [cat, setCat] = useState(""), [aud, setAud] = useState(""), [page, setPage] = useState(1);
  /* simple stemming so "rotate" finds "rotating" and "locked" finds "lock" */
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s|e)$/, "") : w));
  const list = useMemo(() => ARTICLES.filter((a) => (!cat || a.cat === cat) && (!aud || a.aud === aud || a.aud === "Everyone")
    && words.every((w) => [a.id, a.title, a.cat, a.summary, ...a.steps].join(" ").toLowerCase().includes(w))).sort((x, y) => y.updated.localeCompare(x.updated)), [cat, aud, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const faqHits = words.length ? FAQS.filter((f) => words.every((w) => `${f[0]} ${f[1]}`.toLowerCase().includes(w))) : [];
  const PAGE = 8, pages = Math.max(1, Math.ceil(list.length / PAGE)), pg = Math.min(page, pages), shown = list.slice((pg - 1) * PAGE, pg * PAGE);
  return (
    <>
      <div className="mb-4 flex gap-2">
        <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search help" placeholder="Search guides, runbooks, dictionaries and FAQs, for example: rotate API key, account locked, reconciliation" />
        {q && <Button type="button" variant="light" onClick={() => setQ("")}>Clear</Button>}
      </div>
      {faqHits.length > 0 && <div className="mb-4 rounded-md border border-[#e6ebf2] bg-[#f9fbfd] p-3 text-xs"><div className="mb-1 font-semibold text-primary">From the FAQ</div>
        {faqHits.map((f) => <div key={f[0]} className="py-1"><b>{f[0]}</b> <span className="text-[#4b5468]">{f[1]}</span>{f[3] && <button type="button" onClick={() => article(f[3])} className="ml-1 text-primary hover:text-gold">Read the guide</button>}</div>)}</div>}
      <Card className="mb-4">
        <CardHeader title="Knowledge Hub" description={`${list.length} article${list.length === 1 ? "" : "s"}${q ? ` for "${q}"` : ""}`} icon={<Icon name="fas fa-book-open" />}
          actions={<Select aria-label="Audience" value={aud} onChange={(e) => { setAud(e.target.value); setPage(1); }} className="w-44"><option value="">Any Audience</option>{AUDIENCES.map((x) => <option key={x}>{x}</option>)}</Select>} />
        <div className="flex flex-wrap gap-1.5 px-4 pt-3">{["", ...CATEGORIES].map((c) => <button key={c || "all"} type="button" onClick={() => { setCat(c); setPage(1); }}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${cat === c ? "border-primary bg-primary text-white" : "border-[#dce3eb] text-[#657087] hover:text-primary"}`}>{c || "All"}</button>)}</div>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full min-w-[760px] text-xs">
            <thead><tr className="bg-[#f7f9fc]">{["Article", "Category", "For", "Updated"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
            <tbody>
              {shown.map((a) => <tr key={a.id} className="cursor-pointer hover:bg-[#fafbfd]" onClick={() => article(a.id)}>
                <td className={td}><div className="font-semibold text-primary">{a.title}</div><div className={sub}>{a.id} • {a.summary}</div></td><td className={td}>{a.cat}</td><td className={td}>{a.aud}</td><td className={`${td} whitespace-nowrap`}>{day(a.updated)}</td></tr>)}
              {!list.length && <tr><td colSpan={4} className="py-10 text-center text-muted">No articles match. Try fewer words, or raise a ticket.</td></tr>}
            </tbody>
          </table>
        </div>
        {list.length > PAGE && <div className="flex items-center justify-between border-t border-[#eef1f5] px-4 py-3 text-xs text-[#8d95a7]"><span>Showing {(pg - 1) * PAGE + 1} to {Math.min(pg * PAGE, list.length)} of {list.length} articles</span>
          <div className="flex gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} className={`size-7 rounded ${n === pg ? "bg-primary text-white" : "border border-[#dce3eb] text-primary"}`}>{n}</button>)}</div></div>}
      </Card>
    </>
  );
}

function ArticleView({ a, fb, onClose, onTicket }: { a: Article; fb: { yes: number; no: number; mine: boolean | null }; onClose: () => void; onTicket: () => void }) {
  const [mine, setMine] = useState(fb.mine), [pending, start] = useTransition();
  const router = useRouter();
  const vote = (h: boolean) => start(async () => { const r = await voteArticle(a.id, h); if (r.error) toast.error(r.error); else { setMine(h); router.refresh(); } });
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-book-open" />} title={a.title}
      footer={<><Link href={a.page} className="mr-auto inline-flex h-8 items-center rounded-[7px] border border-[#dce3eb] bg-white px-3 text-xs font-semibold text-primary hover:bg-[#f7f9fc]"><Icon name="fas fa-external-link-alt" className="mr-1" />Open Page</Link>
        <Button type="button" onClick={onTicket}><Icon name="fas fa-ticket-alt" className="mr-1" />Still Stuck? Raise a Ticket</Button></>}>
      <div className={sub}>{a.id} • {a.cat} • For {a.aud} • Updated {day(a.updated)}</div>
      <p className="mt-3 text-xs text-[#4b5468]">{a.summary}</p>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs text-[#4b5468]">{a.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <div className="mt-4 border-t border-[#eef1f5] pt-3 text-xs text-[#4b5468]">
        {mine != null ? <>Thanks for the feedback.{mine ? "" : " If you are still stuck, raise a ticket."}</> : <>Was this helpful?
          <Button type="button" variant="light" size="sm" className="ml-2" disabled={pending} onClick={() => vote(true)}><Icon name="fas fa-thumbs-up" className="mr-1" />Yes</Button>
          <Button type="button" variant="light" size="sm" className="ml-1" disabled={pending} onClick={() => vote(false)}><Icon name="fas fa-thumbs-down" className="mr-1" />No</Button></>}
        {fb.yes + fb.no > 0 && <span className={`ml-2 ${sub}`}>{fb.yes} of {fb.yes + fb.no} found it helpful</span>}
      </div>
    </Modal>
  );
}

/* ---------- FAQ, status, contacts, releases ---------- */
export function FaqCard() {
  const { article } = useContext(C);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Card className="mb-4"><CardHeader title="Frequently Asked Questions" icon={<Icon name="fas fa-question-circle" />} />
      <div className="px-4 pb-2">{FAQS.map((f, i) => <div key={f[0]} className="border-b border-[#eef1f5] py-2 last:border-0">
        <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full justify-between text-left text-xs font-semibold text-[#2b3350]"><span>{f[0]}</span><Icon name={`fas fa-chevron-${open === i ? "up" : "down"}`} className="ml-2 text-[#8d95a7]" /></button>
        {open === i && <p className="pt-2 text-xs text-[#4b5468]">{f[1]}{f[2] && <> <Link href={f[2][0]} className="text-primary hover:text-gold">{f[2][1]}</Link>.</>}{f[3] && <button type="button" onClick={() => article(f[3])} className="ml-1 text-primary hover:text-gold">Read the guide</button>}</p>}
      </div>)}</div>
    </Card>
  );
}

export function StatusCard({ components, incidents, checked }: { components: HelpData["components"]; incidents: HelpData["incidents"]; checked: string }) {
  const bad = components.filter((c) => c.state !== "Operational");
  return (
    <Card className="mb-4" id="status"><CardHeader title="Platform Status" description={bad.length ? `${bad.length} component${bad.length === 1 ? "" : "s"} need attention. Checked ${checked} today.` : "Everything is running normally."} icon={<Icon name="fas fa-heartbeat" />} />
      <ul className="space-y-2 px-4 pb-3 text-xs">{components.map((c) => <li key={c.name} className="flex items-start justify-between gap-2"><span>{c.href ? <Link href={c.href} className="text-[#2b3350] hover:text-primary">{c.name}</Link> : c.name}{c.note && <span className={`block ${sub}`}>{c.note}</span>}</span><Badge tone={CSTATE[c.state] ?? "neutral"}>{c.state}</Badge></li>)}</ul>
      <div className="border-t border-[#eef1f5] px-4 py-3"><div className="mb-1 text-xs font-semibold text-primary">Recent Incidents</div>
        <ul className="space-y-1.5 text-xs">{incidents.map((i, k) => <li key={k}><Link href={i.href} className="text-[#2b3350] hover:text-primary">{i.title}</Link><span className={`block ${sub}`}>{when(i.at)} • {i.severity} • {i.status}</span></li>)}
          {!incidents.length && <li className={sub}>No incidents in the last 30 days.</li>}</ul></div>
    </Card>
  );
}

export function ContactsCard() {
  return (
    <Card className="mb-4"><CardHeader title="Who to Contact" icon={<Icon name="fas fa-headset" />} />
      <ul className="space-y-2 px-4 pb-3 text-xs">{TEAMS.map((t) => <li key={t[0]}><b className="text-[#2b3350]">{t[0]}</b><span className={`block ${sub}`}>{t[1]}</span><span className={`block ${sub}`}>{t[2]} • <a href={`mailto:${t[3]}`} className="text-primary">{t[3]}</a></span></li>)}
        <li className={sub}>Critical alerts escalate after {ESCALATE.Critical} minutes and High after {ESCALATE.High} minutes if nobody acknowledges them.</li></ul>
    </Card>
  );
}

export function ReleasesCard() {
  return (
    <Card className="mb-4"><CardHeader title="Release Notes" icon={<Icon name="fas fa-rocket" />} />
      <ul className="space-y-2 px-4 pb-3 text-xs">{RELEASES.map((r) => <li key={r[0]}><b className="text-[#2b3350]">Release {r[0]}</b><span className={`block ${sub}`}>{day(r[1])}</span><span className="text-[#4b5468]">{r[2]}</span></li>)}</ul>
    </Card>
  );
}

/* ---------- Tickets ---------- */
export function TicketsCard({ tickets }: { tickets: Ticket[] }) {
  const { ticket } = useContext(C);
  const [q, setQ] = useState(""), [st, setSt] = useState("open"), [who, setWho] = useState(""), [page, setPage] = useState(1);
  const [pending, start] = useTransition();
  const router = useRouter();
  const list = tickets.filter((t) => (st === "open" ? t.status !== "Resolved" : !st || t.status === st) && (!who || t.mine)
    && (!q.trim() || [t.code, t.subject, t.ref].join(" ").toLowerCase().includes(q.trim().toLowerCase())));
  const PAGE = 10, pages = Math.max(1, Math.ceil(list.length / PAGE)), pg = Math.min(page, pages), shown = list.slice((pg - 1) * PAGE, pg * PAGE);
  const act = (t: Ticket, k: "resolve" | "reopen") => start(async () => { const r = await setTicketStatus(t.id, k); if (r.error) toast.error(r.error); else { toast.success(r.message); router.refresh(); } });
  return (
    <Card id="tickets"><CardHeader title="Support Tickets" description="Tickets raised with HBG support teams" icon={<Icon name="fas fa-ticket-alt" />} actions={<RaiseButton />} />
      <div className="grid gap-2 px-4 pt-3 sm:grid-cols-[1fr_180px_180px_auto]">
        <Input aria-label="Search tickets" placeholder="Ticket ID, subject, related ID..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <Select aria-label="Status" value={st} onChange={(e) => { setSt(e.target.value); setPage(1); }}><option value="open">Not resolved</option>{TICKET_STATUSES.map((s) => <option key={s}>{s}</option>)}<option value="">All tickets</option></Select>
        <Select aria-label="Raised by" value={who} onChange={(e) => { setWho(e.target.value); setPage(1); }}><option value="mine">Raised by me</option><option value="">Raised by anyone</option></Select>
        <Button type="button" variant="light" onClick={() => { setQ(""); setSt("open"); setWho(""); }} aria-label="Reset"><Icon name="fas fa-redo" /></Button>
      </div>
      <div className="overflow-x-auto">
        <table className="mt-2 w-full min-w-[900px] text-xs">
          <thead><tr className="bg-[#f7f9fc]">{["Ticket", "Category", "Priority", "Raised By", "Assigned To", "Last Update", "Status", "Actions"].map((c) => <th key={c} className={th}>{c}</th>)}</tr></thead>
          <tbody>
            {shown.map((t) => <tr key={t.id}>
              <td className={td}><button type="button" onClick={() => ticket(t.code)} className="font-mono text-[11px] font-semibold text-primary hover:text-gold">{t.code}</button><div className={sub}>{t.subject}</div></td>
              <td className={td}>{t.cat}{t.ref && <div className={sub}>{t.ref}</div>}</td>
              <td className={td}><Badge tone={PRI[t.pri]}>{t.pri}</Badge></td>
              <td className={td}>{t.mine ? "You" : t.by}</td><td className={td}>{t.to}</td>
              <td className={`${td} whitespace-nowrap`}>{day(t.updated)}</td>
              <td className={td}><Badge tone={TSTATE[t.status] ?? "neutral"}>{t.status}</Badge></td>
              <td className={td}><RowMenu items={[]} actions={[{ label: "View", icon: "fas fa-eye", onClick: () => ticket(t.code) },
                ...(t.mine ? [t.status === "Resolved" ? { label: "Reopen", icon: "fas fa-undo", onClick: () => act(t, "reopen") } : { label: "Mark Resolved", icon: "fas fa-check", onClick: () => act(t, "resolve") }] : [])]} /></td>
            </tr>)}
            {!list.length && <tr><td colSpan={8} className="py-10 text-center text-muted">{tickets.length ? "No tickets match these filters" : "No tickets"}</td></tr>}
          </tbody>
        </table>
      </div>
      {pending && <span className="sr-only">Saving</span>}
      {list.length > 0 && <div className="flex items-center justify-between border-t border-[#eef1f5] px-4 py-3 text-xs text-[#8d95a7]"><span>Showing {(pg - 1) * PAGE + 1} to {Math.min(pg * PAGE, list.length)} of {list.length} tickets</span>
        {pages > 1 && <div className="flex gap-1">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} className={`size-7 rounded ${n === pg ? "bg-primary text-white" : "border border-[#dce3eb] text-primary"}`}>{n}</button>)}</div>}</div>}
    </Card>
  );
}

function TicketView({ t, onClose }: { t: Ticket; onClose: () => void }) {
  const [reply, setReply] = useState(""), [pending, start] = useTransition();
  const router = useRouter();
  const send = () => start(async () => { const r = await replyTicket(t.id, reply); if (r.error) toast.error(r.error); else { toast.success(r.message); setReply(""); router.refresh(); } });
  const status = (k: "resolve" | "reopen") => start(async () => { const r = await setTicketStatus(t.id, k); if (r.error) toast.error(r.error); else { toast.success(r.message); router.refresh(); } });
  return (
    <Modal open onClose={onClose} size="lg" icon={<Icon name="fas fa-ticket-alt" />} title={<span><span className="font-mono">{t.code}</span> • {t.subject}</span>}
      footer={<>{t.mine && (t.status === "Resolved" ? <Button type="button" variant="light" className="mr-auto" disabled={pending} onClick={() => status("reopen")}><Icon name="fas fa-undo" className="mr-1" />Reopen</Button>
        : <Button type="button" variant="light" className="mr-auto" disabled={pending} onClick={() => status("resolve")}><Icon name="fas fa-check" className="mr-1" />Mark Resolved</Button>)}
        <Button type="button" variant="light" onClick={onClose}>Close</Button>{t.status !== "Resolved" && <Button type="button" disabled={pending || reply.trim().length < 2} onClick={send}><Icon name="fas fa-reply" className="mr-1" />Send Reply</Button>}</>}>
      <div className="flex flex-wrap items-center gap-2 text-xs"><Badge tone={TSTATE[t.status] ?? "neutral"}>{t.status}</Badge><Badge tone={PRI[t.pri]}>{t.pri}</Badge><span className={sub}>Raised {day(t.created)} by {t.mine ? "you" : t.by} • {t.cat} • Assigned to {t.to}{t.ref ? ` • ${t.ref}` : ""}</span></div>
      <ol className="mt-3 space-y-2">{t.thread.map((m) => <li key={m.id} className={`rounded-md px-3 py-2 text-xs ${m.who === "You" ? "bg-[#eef3fb]" : "bg-[#f7f9fc]"}`}>
        <div className="flex justify-between"><b className="text-[#2b3350]">{m.who}</b><span className={sub}>{when(m.at)}</span></div>
        <p className="mt-1 whitespace-pre-line text-[#4b5468]">{m.text}</p>
        {m.file && <a href={`/api/help/attachments/${m.id}`} className="mt-1 inline-flex items-center text-[11px] font-semibold text-primary hover:text-gold"><Icon name="fas fa-paperclip" className="mr-1" />{m.file.name} ({Math.max(1, Math.round(m.file.size / 1024))} KB)</a>}
      </li>)}</ol>
      {t.status !== "Resolved" ? <div className="mt-3"><Label htmlFor="tReply">Reply</Label><Textarea id="tReply" rows={3} maxLength={4000} value={reply} onChange={(e) => setReply(e.target.value)} /></div>
        : <p className={`mt-3 ${sub}`}>This ticket is resolved.{t.mine ? " Reopen it to reply." : ""}</p>}
    </Modal>
  );
}

function NewTicket({ pre, onClose, onDone }: { pre: { subject?: string; desc?: string; cat?: string; ref?: string }; onClose: () => void; onDone: (code: string) => void }) {
  const [cat, setCat] = useState(pre.cat ?? TICKET_CATS[0]), [pri, setPri] = useState("P3"), [ref, setRef] = useState(pre.ref ?? ""), [subject, setSubject] = useState(pre.subject ?? "");
  const [desc, setDesc] = useState(pre.desc ?? ""), [impact, setImpact] = useState(""), [file, setFile] = useState<File | null>(null), [tried, setTried] = useState(false), [busy, setBusy] = useState(false);
  const router = useRouter();
  const ext = file?.name.split(".").pop()?.toLowerCase() ?? "";
  const fileErr = file ? (!FILE_TYPES.includes(ext) ? `Attach a ${FILE_TYPES.join(", ")} file.` : file.size > MAX_FILE ? "The file is larger than 10 MB." : "") : "";
  const bad = { subject: subject.trim().length < 10 || subject.trim().length > 120, desc: desc.trim().length < 30, ref: !!ref.trim() && !REF_RE.test(ref.trim().toUpperCase()), impact: pri === "P1" && impact.trim().length < 5, file: !!fileErr };
  const err = (b: boolean) => (tried && b ? "border-[#dc3545]" : "");
  const go = async () => {
    setTried(true);
    if (Object.values(bad).some(Boolean)) return;
    setBusy(true);
    const fd = new FormData();
    Object.entries({ category: cat, priority: pri, ref, subject, description: desc, impact }).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("file", file);
    const res = await fetch("/api/help/tickets", { method: "POST", body: fd }), j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { toast.error(j.error ?? "Could not raise the ticket."); return; }
    toast.success(`${j.code} raised. ${j.team} will pick it up.`);
    router.refresh(); onDone(j.code);
  };
  return (
    <Modal open onClose={onClose} size="lg" title="Raise a Ticket" footer={<><Button type="button" variant="light" onClick={onClose}>Cancel</Button><Button type="button" disabled={busy} onClick={go}><Icon name="fas fa-paper-plane" className="mr-1" />Submit Ticket</Button></>}>
      <div className="grid gap-3 sm:grid-cols-3">
        <div><Label htmlFor="nCat">Category</Label><Select id="nCat" value={cat} onChange={(e) => setCat(e.target.value)}>{TICKET_CATS.map((c) => <option key={c}>{c}</option>)}</Select><p className={sub}>Goes to {CATEGORY_TEAM[cat]}</p></div>
        <div><Label htmlFor="nPri">Priority</Label><Select id="nPri" value={pri} onChange={(e) => setPri(e.target.value)}>{PRIORITIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></div>
        <div><Label htmlFor="nRef">Related ID (optional)</Label><Input id="nRef" placeholder="INT-003, SUR-000004, ALT-000342" value={ref} onChange={(e) => setRef(e.target.value)} className={err(bad.ref)} />{tried && bad.ref && <p className="mt-1 text-[11px] text-[#dc3545]">Related ID is not an HBG ID.</p>}</div>
      </div>
      <div className="mt-3"><Label htmlFor="nSubject">Subject *</Label><Input id="nSubject" maxLength={120} value={subject} onChange={(e) => setSubject(e.target.value)} className={err(bad.subject)} />{tried && bad.subject && <p className="mt-1 text-[11px] text-[#dc3545]">Subject must be 10 to 120 characters.</p>}</div>
      <div className="mt-3"><Label htmlFor="nDesc">What happened, and what did you expect? *</Label><Textarea id="nDesc" rows={4} maxLength={4000} value={desc} onChange={(e) => setDesc(e.target.value)} className={err(bad.desc)} />
        {tried && bad.desc && <p className="mt-1 text-[11px] text-[#dc3545]">Describe the problem in at least 30 characters.</p>}<p className={sub}>Do not include API keys or passwords.</p></div>
      {pri === "P1" && <div className="mt-3"><Label htmlFor="nImpact">Business impact (needed for P1) *</Label><Input id="nImpact" maxLength={300} placeholder="For example: all Toluna surveys stopped receiving respondents" value={impact} onChange={(e) => setImpact(e.target.value)} className={err(bad.impact)} />
        {tried && bad.impact && <p className="mt-1 text-[11px] text-[#dc3545]">P1 tickets need the business impact.</p>}</div>}
      <div className="mt-3"><Label htmlFor="nFile">Screenshot or file (optional)</Label><Input id="nFile" type="file" accept={FILE_TYPES.map((x) => `.${x}`).join(",")} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className={err(bad.file)} />
        <p className={`mt-1 text-[11px] ${fileErr ? "text-[#dc3545]" : "text-[#8d95a7]"}`}>{fileErr || `${FILE_TYPES.join(", ").toUpperCase()}, up to 10 MB.`}</p></div>
    </Modal>
  );
}
