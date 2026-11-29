"use client";

/* PRD 11.8: Record Result, Add Test Case, Add Standard Cases and Sign off UAT */

import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import type { ActionState } from "@/lib/actions";
import { TEST_PRIORITIES, TEST_RESULTS, TEST_SUITES } from "@/config/integration-tests";
import { addStandardCases, addTestCase, recordResult, signOffUat } from "./actions";

type Fn = (s: ActionState | undefined, fd: FormData) => Promise<ActionState | undefined>;

function FormModal({ title, fn, submit, onClose, children }: { title: string; fn: Fn; submit: string; onClose: () => void; children: React.ReactNode }) {
  const [state, action, pending] = useActionState(fn, undefined);
  useEffect(() => {
    if (state?.ok) { toast.success("Saved"); onClose(); }
    else if (state?.error) toast.error(state.error);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Modal open onClose={onClose} title={title} size="lg" icon={<Icon name="fas fa-vial" />}>
      <form action={action}>
        <div className="grid grid-cols-2 gap-3 p-4">{children}</div>
        <div className="flex justify-end gap-1 border-t border-[#e9ecef] p-4">
          <Button type="button" variant="light" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}{submit}</Button>
        </div>
      </form>
    </Modal>
  );
}

export type CaseLite = { id: number; code: string; name: string; method: string; endpoint: string; expectedStatus: number; expectedResponse: string; result: string; actualStatus: number | null; actualResponse: string | null; evidence: string | null };

export function RecordButton({ c }: { c: CaseLite }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button variant="light" size="sm" onClick={() => setOpen(true)}><Icon name="fas fa-clipboard-check" />Record</Button>
    {open && <FormModal title={`${c.code} • ${c.name}`} fn={recordResult.bind(null, c.id)} submit="Save Result" onClose={() => setOpen(false)}>
      <div className="col-span-2 rounded-[6px] bg-[#f7f9fc] p-3 text-[#606980]"><div className="font-mono text-[11px]">{c.method} {c.endpoint}</div>
        <div className="mt-1"><b className="text-heading">Expected:</b> HTTP {c.expectedStatus} • {c.expectedResponse}</div></div>
      <div><Label htmlFor="t-res">Result</Label><Select id="t-res" name="result" defaultValue={c.result === "not_run" ? "passed" : c.result}>{TEST_RESULTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></div>
      <div><Label htmlFor="t-st">Actual HTTP status</Label><Input id="t-st" name="actualStatus" type="number" min={100} max={599} defaultValue={c.actualStatus ?? c.expectedStatus} /></div>
      <div className="col-span-2"><Label htmlFor="t-act">Actual response</Label><Textarea id="t-act" name="actualResponse" rows={2} maxLength={1000} defaultValue={c.actualResponse ?? ""} placeholder="What came back. Required when the test failed." /></div>
      <div className="col-span-2"><Label htmlFor="t-ev">Evidence</Label><Textarea id="t-ev" name="evidence" rows={2} maxLength={1000} defaultValue={c.evidence ?? ""} placeholder="API log ID, postback log, ticket or screenshot reference" /></div>
    </FormModal>}
  </>;
}

export function CaseToolbar({ integrationId, integration, ready, signedOff, hasStandardGap }: { integrationId: number; integration: string; ready: boolean; signedOff: boolean; hasStandardGap: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const act = (fn: () => Promise<ActionState>, ok: string) => start(async () => { const r = await fn(); if (r?.error) toast.error(r.error); else toast.success(ok); });
  return <div className="flex flex-wrap gap-1">
    {hasStandardGap && <Button variant="light" size="sm" disabled={busy} onClick={() => act(() => addStandardCases(integrationId), "Standard cases added")}><Icon name="fas fa-list" />Add Standard Cases</Button>}
    <Button variant="light" size="sm" onClick={() => setOpen(true)}><Icon name="fas fa-plus" />Add Test Case</Button>
    {!signedOff && <Button size="sm" disabled={busy || !ready} title={ready ? "" : "Every critical and high case must pass first"}
      onClick={() => { if (confirm(`Sign off UAT for ${integration}? This records today's date as the UAT certification.`)) act(() => signOffUat(integrationId), "UAT signed off"); }}><Icon name="fas fa-certificate" />Sign off UAT</Button>}
    {open && <FormModal title={`New Test Case • ${integration}`} fn={addTestCase.bind(null, integrationId)} submit="Add Test Case" onClose={() => setOpen(false)}>
      <div><Label htmlFor="n-code">Code</Label><Input id="n-code" name="code" required maxLength={20} placeholder="QUOTA-02" /></div>
      <div><Label htmlFor="n-suite">Suite</Label><Select id="n-suite" name="suite" defaultValue="Surveys">{TEST_SUITES.map((s) => <option key={s}>{s}</option>)}</Select></div>
      <div className="col-span-2"><Label htmlFor="n-name">What is tested</Label><Input id="n-name" name="name" required maxLength={200} /></div>
      <div><Label htmlFor="n-m">Method</Label><Select id="n-m" name="method" defaultValue="GET">{["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => <option key={m}>{m}</option>)}</Select></div>
      <div><Label htmlFor="n-ep">Endpoint</Label><Input id="n-ep" name="endpoint" required maxLength={300} placeholder="/surveys/{id}" /></div>
      <div><Label htmlFor="n-es">Expected HTTP status</Label><Input id="n-es" name="expectedStatus" type="number" min={100} max={599} defaultValue={200} /></div>
      <div><Label htmlFor="n-p">Priority</Label><Select id="n-p" name="priority" defaultValue="high">{TEST_PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}</Select></div>
      <div className="col-span-2"><Label htmlFor="n-er">Expected response</Label><Textarea id="n-er" name="expectedResponse" required rows={2} maxLength={500} /></div>
    </FormModal>}
  </div>;
}
