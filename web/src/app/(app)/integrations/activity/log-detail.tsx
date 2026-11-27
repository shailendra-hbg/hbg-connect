"use client";
import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";

export type LogDetail = { logId: string; integration: string; correlation: string; method: string; status: number; latency: number; retry: number; endpoint: string; at: string; error: string | null };

/* api-activity.php → API Request Details modal (request bodies are never stored, so only sanitized metadata is shown) */
export function LogDetailButton({ log }: { log: LogDetail }) {
  const [open, setOpen] = useState(false);
  const item = (k: string, v: React.ReactNode) => <div><div className="text-[11px] text-[#8d95a7]">{k}</div><div className="font-semibold text-primary">{v}</div></div>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title="View Details" className="inline-grid size-[29px] place-items-center rounded-[5px] border border-[#e1e3e7] text-primary hover:bg-[#f8f9fa]"><Icon name="far fa-eye" /></button>
      <Modal open={open} onClose={() => setOpen(false)} title={`API Request Details • ${log.logId}`} icon={<Icon name="fas fa-file-code" />} size="lg">
        <div className="grid gap-3 text-xs sm:grid-cols-3">
          {item("Integration", log.integration)}{item("Correlation ID", <span className="font-mono">{log.correlation}</span>)}{item("HTTP Method", log.method)}
          {item("HTTP Response Code", log.status)}{item("Latency", `${log.latency} ms`)}{item("Retry Count", log.retry)}
        </div>
        <div className="mt-3 text-xs">{item("Endpoint", <span className="font-mono">{log.endpoint}</span>)}</div>
        <div className="mt-3 text-[11px] text-[#8d95a7]">Sanitized Request Metadata</div>
        <pre className="mt-1 overflow-x-auto rounded-md bg-[#1f2537] p-3 text-[11px] text-[#d5dbea]">{JSON.stringify({
          correlation_id: log.correlation, method: log.method, endpoint: log.endpoint, timestamp: log.at, http_status: log.status, latency_ms: log.latency, retry_count: log.retry,
          ...(log.error ? { error_type: log.error } : {}), headers: { authorization: "••••••••", "content-type": "application/json" }, payload: "[masked]",
        }, null, 2)}</pre>
      </Modal>
    </>
  );
}
