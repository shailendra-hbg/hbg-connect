"use client";

/* targeting-qualifications.php: summary cards, the ordered qualification rules, client / supplier mapping,
   mapping validation, Who Qualifies, the screener preview, Unsaved Changes, and the Library / Custom
   Question / Save Targeting modals. */

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Switch, Textarea } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/stat-card";
import { SURVEY_COUNTRIES } from "@/config/survey-create";
import {
  RANGE_OPS, SELECT_OPS, describeRule, ruleError, targetingChanges,
  type Change, type ClientQualMap, type LibraryQual, type QualProfile, type Rule, type RuleOp,
} from "@/config/targeting";
import { useFormSubmit } from "@/lib/use-form-submit";
import { cn } from "@/lib/utils";
import { saveTargeting } from "./actions";

type Survey = { id: number; code: string; name: string; status: string; country: string; client: string; version: number };
type Supplier = { id: number; name: string; profile: QualProfile };
type Check = { level: "ok" | "warn" | "err"; text: string; detail?: string };
type Issue = { level: "warn" | "err"; title: string; desc: string; fix?: boolean };
type SaveResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; version?: number };

const MAPPING_PAGE = "/integrations/mapping";

/* values a supplier must be able to send or recognise for this rule */
const selectedValues = (r: Rule, m: LibraryQual) => m.type === "range" ? [] : r.op === "in" ? r.values : m.answers.filter((a) => !r.values.includes(a));

function supplierCheck(s: Supplier, r: Rule, m: LibraryQual): Check {
  if (m.passive) return { level: "ok", text: "Detected" };
  if (!s.profile.profiled.includes(r.code)) return { level: "warn", text: "Not profiled", detail: `${s.name} does not profile ${m.name}, so the HBG screener asks it.` };
  const vals = selectedValues(r, m);
  const bad = (s.profile.unmapped?.[r.code] ?? []).filter((v) => vals.includes(v));
  if (bad.length) return { level: "err", text: "Unmapped value", detail: `${s.name} has no code for ${bad.join(", ")} in ${m.name}.` };
  const c = s.profile.conflict?.[r.code];
  const hit = c?.values.filter((v) => vals.includes(v)) ?? [];
  if (c && hit.length && hit.length < c.values.length) return { level: "err", text: "Conflicting mapping", detail: `${s.name} maps ${c.values.join(" and ")} to one code (${c.code}), but this rule only allows ${hit.join(", ")}.` };
  return { level: "ok", text: "Mapped" };
}

function MapChip({ c }: { c: Check }) {
  const tone = { ok: "bg-[#e9f8f1] text-[#17815b]", warn: "bg-[#fff4df] text-[#b7791f]", err: "bg-[#fdecec] text-[#c44242]" }[c.level];
  const icon = { ok: "fas fa-check", warn: "fas fa-exclamation", err: "fas fa-times" }[c.level];
  return <span title={c.detail} className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold", tone)}><Icon name={icon} />{c.text}</span>;
}

export function TargetingView({ survey, clientMap, suppliers, library, initial, canEdit }: {
  survey: Survey; clientMap: ClientQualMap | null; suppliers: Supplier[]; library: LibraryQual[]; initial: Rule[]; canEdit: boolean;
}) {
  const router = useRouter();
  const [base, setBase] = useState(initial);
  const [rules, setRules] = useState(initial);
  const [version, setVersion] = useState(survey.version);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [modal, setModal] = useState<"library" | "custom" | "save" | null>(null);

  const defOf = useCallback((r: Rule) => r.def ?? library.find((m) => m.code === r.code)!, [library]);
  const changes = targetingChanges(base, rules, defOf);
  const update = (i: number, patch: Partial<Rule>) => setRules((rs) => rs.map((r, x) => x === i ? { ...r, ...patch } : r));
  const move = (i: number, d: -1 | 1) => setRules((rs) => { const n = [...rs]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });

  /* mapping + validation */
  const clientCheck = (r: Rule, m: LibraryQual): Check | null => {
    if (!clientMap) return null;
    if (m.passive) return { level: "ok", text: "Detected" };
    return clientMap[r.code] ? { level: "ok", text: `${survey.client} ${clientMap[r.code]}` }
      : { level: "warn", text: "Not in client API", detail: `${survey.client} has no matching question for ${m.name}. It is applied by HBG only.` };
  };
  const issues: Issue[] = rules.flatMap((r) => {
    const m = defOf(r), out: Issue[] = [];
    const e = ruleError(r, m);
    if (e) out.push({ level: "err", title: "Invalid answers", desc: e });
    const c = clientCheck(r, m);
    if (c && c.level !== "ok") out.push({ level: c.level, title: `Client: ${c.text}`, desc: c.detail ?? "", fix: true });
    for (const s of suppliers) {
      const x = supplierCheck(s, r, m);
      if (x.level !== "ok") out.push({ level: x.level, title: `${s.name}: ${x.text}`, desc: x.detail ?? "", fix: x.level === "err" });
    }
    return out;
  }).sort((a, b) => (a.level === "err" ? 0 : 1) - (b.level === "err" ? 0 : 1));
  const errs = issues.filter((x) => x.level === "err").length, warns = issues.length - errs;
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  /* questions every allocated supplier already profiles are skipped by the HBG screener */
  const asked = rules.filter((r) => !defOf(r).passive && suppliers.some((s) => !s.profile.profiled.includes(r.code)));
  const required = rules.filter((r) => r.required);
  const clientMapped = rules.filter((r) => clientCheck(r, defOf(r))?.level === "ok").length;

  const onOk = useCallback((s: SaveResult) => {
    toast.success(`Targeting v${s.version} saved.`);
    setBase(rules); setVersion(s.version!); setNote(""); setModal(null);
    router.refresh();
  }, [rules, router]);
  const { onSubmit, pending } = useFormSubmit<SaveResult>(saveTargeting.bind(null, survey.id), onOk, () => setModal(null));
  const review = () => {
    if (!note.trim()) { setNoteError("Add a short note for the version history."); document.getElementById("tq-note")?.focus(); return; }
    setNoteError("");
    setModal("save");
  };
  const discard = () => { if (!changes.length || confirm("Discard all unsaved targeting changes?")) { setRules(base); setNote(""); setNoteError(""); } };
  const addRules = (defs: LibraryQual[], temp = false) => {
    setRules((rs) => [...rs, ...defs.map((m): Rule => ({
      code: m.code, op: m.type === "range" ? "between" : "in", values: [], min: m.type === "range" ? String(Math.max(18, m.min ?? 18)) : "", max: m.type === "range" ? "65" : "",
      required: true, source: "Manual", ...(temp || !library.includes(m) ? { def: m, temp } : {}),
    }))]);
    setModal(null);
  };
  const marketName = SURVEY_COUNTRIES.find((c) => c.code === survey.country)?.name ?? survey.country;

  return (
    <>
      {canEdit && (
        <div className="mb-4 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="light" size="sm" onClick={discard} disabled={!changes.length}><Icon name="fas fa-undo" className="mr-1" />Discard Changes</Button>
          <Button type="button" size="sm" onClick={review} disabled={!changes.length}><Icon name="fas fa-save" className="mr-1" />Save Targeting</Button>
        </div>
      )}

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Qualifications" value={rules.length} hint={`${required.length} required · ${rules.length - required.length} optional`} hintTone="plain" tone="primary" icon={<Icon name="fas fa-filter" />} />
        <StatCard label="Client Mapping" value={clientMap ? `${clientMapped} / ${rules.length}` : "N/A"} tone="info" icon={<Icon name="fas fa-exchange-alt" />}
          hint={!clientMap ? "Manual survey" : clientMapped === rules.length ? `All mapped to ${survey.client}` : `${rules.length - clientMapped} not in ${survey.client} API`}
          hintTone={!clientMap ? "plain" : clientMapped === rules.length ? "success" : "yellow"} />
        <StatCard label="Supplier Mapping Issues" value={errs} tone={errs ? "danger" : "success"} icon={<Icon name="fas fa-exclamation-triangle" />} hintTone={errs ? "danger" : "success"}
          hint={errs ? `${errs} to fix · ${plural(warns, "warning")}` : warns ? `No errors · ${plural(warns, "warning")}` : "No issues"} />
        <StatCard label="HBG Screener Questions" value={asked.length} tone="purple" icon={<Icon name="fas fa-list-ol" />} hintTone="plain"
          hint={asked.length ? "asked by HBG before entry" : "all pre-profiled by suppliers"} />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Card>
            <CardHeader title="Survey Qualifications" description="Asked in this order. Required rules decide who qualifies." icon={<Icon name="fas fa-bullseye" />}
              actions={canEdit && <>
                <Button type="button" variant="light" size="sm" onClick={() => setModal("custom")}><Icon name="fas fa-pen" className="mr-1" />Custom Question</Button>
                <Button type="button" size="sm" onClick={() => setModal("library")}><Icon name="fas fa-book" className="mr-1" />Add from Library</Button>
              </>} />
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f7f9fc] text-left text-[11px] text-[#7b8497]">
                  <tr>{["#", "Qualification", "Operator", "Answers / Range", "Required", ""].map((h, i) => <th key={i} className={cn("px-3 py-2 font-semibold", h === "Required" && "text-center")}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {!rules.length && <tr><td colSpan={6} className="px-3 py-6 text-center text-muted">No qualifications. Everyone who passes security checks qualifies.</td></tr>}
                  {rules.map((r, i) => {
                    const m = defOf(r), range = m.type === "range", err = ruleError(r, m);
                    return (
                      <tr key={r.code} className="border-t border-[#eef1f5] align-top">
                        <td className="px-3 py-3">
                          <span className="grid size-6 place-items-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary">{i + 1}</span>
                          {canEdit && <div className="mt-1 flex flex-col items-center text-[#9aa3b5]">
                            <button type="button" aria-label={`Move ${m.name} up`} disabled={!i} className="hover:text-primary disabled:opacity-30" onClick={() => move(i, -1)}><Icon name="fas fa-chevron-up" /></button>
                            <button type="button" aria-label={`Move ${m.name} down`} disabled={i === rules.length - 1} className="hover:text-primary disabled:opacity-30" onClick={() => move(i, 1)}><Icon name="fas fa-chevron-down" /></button>
                          </div>}
                        </td>
                        <td className="min-w-40 px-3 py-3">
                          <div className="font-semibold text-primary">{m.name}</div>
                          <div className="font-mono text-[10px] text-[#8d95a7]">{m.code}</div>
                          <div className="mt-1 flex flex-wrap gap-1"><Badge tone={m.custom ? "warning" : "neutral"}>{m.cat}</Badge><Badge tone="info">{r.source}</Badge>{r.temp && <Badge tone="neutral">Temporary</Badge>}</div>
                        </td>
                        <td className="px-3 py-3">
                          <Select aria-label={`${m.name} operator`} className="h-8 w-32 text-xs" value={r.op} disabled={!canEdit}
                            onChange={(e) => { const op = e.target.value as RuleOp; update(i, { op, ...(op === "gte" ? { max: "" } : op === "lte" ? { min: "" } : {}) }); }}>
                            {(range ? RANGE_OPS : SELECT_OPS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                          </Select>
                        </td>
                        <td className={cn("min-w-56 px-3 py-3", r.op === "not_in" && "[&_label:has(:checked)]:line-through")}>
                          {range ? (
                            <div className="flex items-center gap-2">
                              {r.op !== "lte" && <Input type="number" aria-label={`${m.name} minimum`} placeholder="Min" min={m.min} max={m.max} className="h-8 w-20" value={r.min} disabled={!canEdit} onChange={(e) => update(i, { min: e.target.value })} />}
                              {r.op === "between" && "to"}
                              {r.op !== "gte" && <Input type="number" aria-label={`${m.name} maximum`} placeholder="Max" min={m.min} max={m.max} className="h-8 w-20" value={r.max} disabled={!canEdit} onChange={(e) => update(i, { max: e.target.value })} />}
                            </div>
                          ) : (
                            <>
                              <div className="flex flex-wrap gap-x-3 gap-y-1">
                                {m.answers.map((a) => (
                                  <label key={a} className="inline-flex items-center gap-1.5">
                                    <input type="checkbox" className="accent-[var(--primary)]" checked={r.values.includes(a)} disabled={!canEdit}
                                      onChange={(e) => update(i, { values: m.answers.filter((x) => x === a ? e.target.checked : r.values.includes(x)) })} />{a}
                                  </label>
                                ))}
                              </div>
                              {canEdit && <div className="mt-1 text-[11px]"><button type="button" className="text-primary hover:text-gold" onClick={() => update(i, { values: [...m.answers] })}>All</button> · <button type="button" className="text-primary hover:text-gold" onClick={() => update(i, { values: [] })}>None</button></div>}
                            </>
                          )}
                          {err && <p className="mt-1 text-[11px] text-[#dc3545]"><Icon name="fas fa-exclamation-circle" className="mr-1" />{err}</p>}
                        </td>
                        <td className="px-3 py-3 text-center"><Switch aria-label={`${m.name} required`} label="" checked={r.required} disabled={!canEdit} onChange={(e) => update(i, { required: e.target.checked })} /></td>
                        <td className="px-3 py-3 text-right">
                          {canEdit && <button type="button" aria-label={`Remove ${m.name}`} title="Remove" className="rounded-md p-1.5 text-[#9aa3b5] hover:bg-[#fdecec] hover:text-[#dc3545]" onClick={() => setRules((rs) => rs.filter((_, x) => x !== i))}><Icon name="fas fa-trash-alt" /></button>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader title="Qualification Mapping" icon={<Icon name="fas fa-exchange-alt" />}
              description={clientMap ? `Client (${survey.client} API) and allocated supplier codes mapped to HBG qualifications` : "Allocated supplier codes mapped to HBG qualifications. Manual survey, so there is no client API mapping."} />
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f7f9fc] text-left text-[11px] text-[#7b8497]">
                  <tr><th className="px-3 py-2">Qualification</th>{clientMap && <th className="px-3 py-2">Client</th>}{suppliers.map((s) => <th key={s.id} className="px-3 py-2">{s.name}</th>)}</tr>
                </thead>
                <tbody>
                  {!rules.length && <tr><td colSpan={suppliers.length + 2} className="px-3 py-4 text-center text-muted">No qualifications to map</td></tr>}
                  {rules.map((r) => {
                    const m = defOf(r), c = clientCheck(r, m);
                    return (
                      <tr key={r.code} className="border-t border-[#eef1f5]">
                        <td className="px-3 py-2 font-semibold text-primary">{m.name}</td>
                        {c && <td className="px-3 py-2"><MapChip c={c} /></td>}
                        {suppliers.map((s) => <td key={s.id} className="px-3 py-2"><MapChip c={supplierCheck(s, r, m)} /></td>)}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader title="Mapping Validation" description="Unmapped values, conflicting mappings and invalid answers" icon={<Icon name="fas fa-clipboard-check" />} />
            <ul className="divide-y divide-[#eef1f5]">
              {!issues.length && <li className="px-4 py-3 text-xs text-[#17815b]"><Icon name="fas fa-check-circle" className="mr-1" /> All qualifications are valid and mapped for the client and every allocated supplier.</li>}
              {issues.map((x, i) => (
                <li key={i} className="flex items-start gap-3 px-4 py-3">
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[10px]", x.level === "err" ? "bg-[#fdecec] text-[#c44242]" : "bg-[#fff4df] text-[#b7791f]")}><Icon name={x.level === "err" ? "fas fa-times" : "fas fa-exclamation"} /></span>
                  <div className="min-w-0 flex-1"><div className="text-xs font-semibold text-primary">{x.title}</div><div className="text-[11px] text-[#7b8497]">{x.desc}</div></div>
                  {x.fix && <Link href={MAPPING_PAGE} className="rounded-md border border-[#dce3eb] px-2.5 py-1 text-[11px] text-[#657087] hover:text-primary">Fix mapping</Link>}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-20">
          <Card>
            <CardHeader title="Who Qualifies" icon={<Icon name="fas fa-user-check" />} />
            <div className="p-4 text-xs leading-relaxed">
              {required.length ? <>A respondent qualifies when {required.map((r, i) => <span key={r.code}>{i > 0 && <b className="text-gold"> AND </b>}<b>{describeRule(r, defOf(r))}</b></span>)}.</> : "No required rules, so every respondent qualifies."}
              {rules.length > required.length && <div className="mt-2 text-muted">Asked but not screened (for quotas and reporting): {rules.filter((r) => !r.required).map((r) => defOf(r).name).join(", ")}.</div>}
            </div>
          </Card>

          <Card>
            <CardHeader title="Screener Preview" description="What the HBG screener shows. Green answers qualify." icon={<Icon name="fas fa-mobile-alt" />} />
            <div className="max-h-[420px] space-y-3 overflow-y-auto p-4">
              {!rules.length && <p className="text-xs text-muted">No questions.</p>}
              {rules.map((r) => {
                const m = defOf(r), skip = !asked.includes(r);
                return (
                  <div key={r.code} className="rounded-md border border-[#e3e7ee] p-2.5">
                    <div className="mb-1.5 text-xs font-semibold text-primary">{m.q}</div>
                    {m.type === "range" ? <div className="text-[11px] text-[#657087]"><Icon name="far fa-keyboard" className="mr-1" />Number entry · qualifies: {describeRule(r, m).replace(`${m.name} is `, "")}</div>
                      : m.answers.map((a) => {
                        const pass = !r.required || (r.op === "in" ? r.values.includes(a) : !r.values.includes(a));
                        return <div key={a} className={cn("text-[11px]", pass ? "text-[#17815b]" : "text-[#9aa3b5] line-through")}><Icon name={m.type === "multi" ? "far fa-square" : "far fa-circle"} className="mr-1.5" />{a}</div>;
                      })}
                    {(m.passive || skip) && <div className="mt-1.5 text-[10px] italic text-[#8d95a7]">{m.passive ? "Not asked: detected from the device" : "Usually skipped: every allocated supplier pre-profiles this"}</div>}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader title="Unsaved Changes" actions={<Badge tone="primary">v{version}</Badge>} />
            <div className="p-4">
              {changes.length ? <ChangeList changes={changes} /> : <p className="text-xs text-muted">No changes yet.</p>}
              {canEdit && <>
                <div className="mt-4">
                  <label htmlFor="tq-note" className="mb-1.5 block text-[12px] font-semibold text-heading">Change note <span className="text-[#dc3545]">*</span></label>
                  <Textarea id="tq-note" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} aria-invalid={!!noteError} />
                  {noteError ? <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{noteError}</p> : <p className="mt-1 text-[11px] text-muted">Add a short note for the version history.</p>}
                </div>
                <Button type="button" className="mt-3 w-full" onClick={review} disabled={!changes.length}><Icon name="fas fa-save" className="mr-1" />Save Targeting</Button>
              </>}
              <p className="mt-3 text-[11px] text-muted">Each save creates a new targeting version in <Link href={`/surveys/${survey.id}/activity`} className="font-semibold text-primary hover:text-gold">Survey Activity</Link>.</p>
            </div>
          </Card>
        </aside>
      </div>

      {modal === "library" && <LibraryModal library={library} used={rules.map((r) => r.code)} country={survey.country} marketName={marketName} onClose={() => setModal(null)} onAdd={(defs) => addRules(defs)} />}
      {modal === "custom" && <CustomModal used={[...library.map((m) => m.code), ...rules.map((r) => r.code)]} onClose={() => setModal(null)} onAdd={(def, temp) => addRules([def], temp)} />}
      <Modal open={modal === "save"} centered onClose={() => setModal(null)}
        title={<span>Save Targeting v{version + 1}<span className="block text-[11px] font-normal text-[#969daf]">Targeting changes are audited.</span></span>}
        footer={<>
          <Button type="button" variant="light" onClick={() => setModal(null)}>Cancel</Button>
          <Button type="submit" form="tq-save" disabled={pending || rules.some((r) => ruleError(r, defOf(r)))}>{pending ? "Saving..." : "Save"}</Button>
        </>}>
        <form id="tq-save" onSubmit={onSubmit}>
          <input type="hidden" name="payload" value={JSON.stringify(rules)} />
          <input type="hidden" name="version" value={version} />
          <input type="hidden" name="note" value={note} />
          <p className="mb-2 text-xs">Save {plural(changes.length, "change")} to <b>{survey.name}</b> ({survey.code})?</p>
          <ChangeList changes={changes} />
          {(survey.status === "live" || errs > 0 || rules.some((r) => ruleError(r, defOf(r)))) && (
            <div className="mt-3 space-y-1 rounded-md bg-[#fff8e8] px-3 py-2 text-[11px] text-[#8a5a00]">
              {rules.some((r) => ruleError(r, defOf(r))) && <p className="text-[#c44242]">Fix the invalid answers before saving.</p>}
              {survey.status === "live" && <p>This survey is Live. The new screener applies to new entries straight away.</p>}
              {errs > 0 && <p>{errs} supplier mapping issue{errs > 1 ? "s are" : " is"} still open. Affected suppliers may send respondents who then fail the HBG screener.</p>}
            </div>
          )}
        </form>
      </Modal>
    </>
  );
}

function ChangeList({ changes }: { changes: Change[] }) {
  return (
    <ul className="max-h-64 space-y-1.5 overflow-y-auto">
      {changes.map((c, i) => (
        <li key={i} className="rounded-md bg-[#f7f9fc] px-2.5 py-1.5 text-[11px]">
          <span className="font-semibold text-primary">{c.label}</span>
          <div className="break-words"><del className="text-[#c44242]">{c.from}</del> → <ins className="text-[#17815b] no-underline">{c.to}</ins></div>
        </li>
      ))}
    </ul>
  );
}

function LibraryModal({ library, used, country, marketName, onClose, onAdd }: {
  library: LibraryQual[]; used: string[]; country: string; marketName: string; onClose: () => void; onAdd: (defs: LibraryQual[]) => void;
}) {
  const [cat, setCat] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const available = library.filter((m) => m.countries === "All" || m.countries.split(",").includes(country));
  const cats = [...new Set(available.map((m) => m.cat))];
  const shown = available.filter((m) => !cat || m.cat === cat);
  return (
    <Modal open size="lg" onClose={onClose} title={<span>Add from Qualification Library<span className="block text-[11px] font-normal text-[#969daf]">HBG standard qualifications available in {marketName}</span></span>}
      footer={<>
        <span className="mr-auto text-xs text-muted">{picked.length} selected</span>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="button" disabled={!picked.length} onClick={() => onAdd(available.filter((m) => picked.includes(m.code)))}>Add Selected</Button>
      </>}>
      <Select aria-label="Category" className="mb-3 w-56" value={cat} onChange={(e) => setCat(e.target.value)}>
        <option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}
      </Select>
      <div className="max-h-[50vh] space-y-2 overflow-y-auto">
        {shown.map((m) => {
          const inUse = used.includes(m.code);
          return (
            <label key={m.code} className={cn("flex cursor-pointer items-start gap-3 rounded-md border border-[#e3e7ee] p-2.5 hover:border-gold", inUse && "cursor-default opacity-60")}>
              <input type="checkbox" className="mt-0.5 accent-[var(--primary)]" disabled={inUse} checked={inUse || picked.includes(m.code)}
                onChange={(e) => setPicked((p) => e.target.checked ? [...p, m.code] : p.filter((x) => x !== m.code))} />
              <span className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-primary">{m.name}</span> <span className="font-mono text-[10px] text-[#8d95a7]">{m.code}</span>
                <span className="block text-[11px] text-[#657087]">{m.q}</span>
                <span className="block text-[10px] text-[#8d95a7]">{m.cat} · {m.type === "range" ? `Number ${m.min}–${m.max}` : m.answers.join(", ")}{inUse && " · Already added"}</span>
              </span>
            </label>
          );
        })}
      </div>
    </Modal>
  );
}

function CustomModal({ used, onClose, onAdd }: { used: string[]; onClose: () => void; onAdd: (def: LibraryQual, temp: boolean) => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name")).trim(), q = String(fd.get("q")).trim();
    const answers = [...new Set(String(fd.get("answers")).split("\n").map((a) => a.trim()).filter(Boolean))];
    const code = `QUAL_CUSTOM_${name.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "")}`.slice(0, 40);
    const err: Record<string, string> = {};
    if (!name) err.name = "Enter a name.";
    else if (used.includes(code)) err.name = "A qualification with this name already exists.";
    if (!q) err.q = "Enter the question respondents see.";
    if (answers.length < 2) err.answers = "Enter at least two answers, one per line.";
    setErrors(err);
    if (Object.keys(err).length) return;
    onAdd({ code, name, cat: "Custom Questions", q, type: fd.get("type") === "multi" ? "multi" : "single", answers, countries: "All", custom: true }, fd.get("temp") === "on");
  };
  const err = (k: string) => errors[k] && <p role="alert" className="mt-1 text-[80%] text-[#dc3545]">{errors[k]}</p>;
  return (
    <Modal open centered onClose={onClose} title={<span>Custom Question<span className="block text-[11px] font-normal text-[#969daf]">A client-specific qualification for this survey</span></span>}
      footer={<>
        <Button type="button" variant="light" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="tq-custom">Add Question</Button>
      </>}>
      <form id="tq-custom" onSubmit={submit} noValidate className="space-y-3">
        <div><label htmlFor="cq-name" className="mb-1.5 block text-[12px] font-semibold text-heading">Name <span className="text-[#dc3545]">*</span></label>
          <Input id="cq-name" name="name" maxLength={80} aria-invalid={!!errors.name} autoFocus />{err("name")}</div>
        <div><label htmlFor="cq-q" className="mb-1.5 block text-[12px] font-semibold text-heading">Question Text <span className="text-[#dc3545]">*</span></label>
          <Input id="cq-q" name="q" maxLength={255} aria-invalid={!!errors.q} />{err("q")}</div>
        <div><label htmlFor="cq-type" className="mb-1.5 block text-[12px] font-semibold text-heading">Answer Type</label>
          <Select id="cq-type" name="type"><option value="single">Single choice</option><option value="multi">Multiple choice</option></Select></div>
        <div><label htmlFor="cq-answers" className="mb-1.5 block text-[12px] font-semibold text-heading">Answers <span className="text-[#dc3545]">*</span></label>
          <Textarea id="cq-answers" name="answers" rows={4} aria-invalid={!!errors.answers} />{err("answers")}</div>
        <label className="inline-flex items-center gap-2 text-xs"><input type="checkbox" name="temp" className="accent-[var(--primary)]" />Temporary: only for this survey (not added to the shared library)</label>
      </form>
    </Modal>
  );
}
