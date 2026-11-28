/* allocation-exceptions.php: categories and the decisions each allows (client-safe) */

/** [key, label, what happens, note needed, new status] */
export type Decision = [string, string, string, boolean, string | null];
const ALLOC: Decision[] = [["note", "Add a note only", "Keeps the exception open.", true, null], ["resolve", "Resolve", "Closes the exception. Say what was changed.", true, "Resolved"]];
const ASK: Decision = ["ask", "Ask the client for a status", "Sent to the account owner to chase; stays as Waiting on Client.", false, "Waiting on Client"];

export const AEX_CATS: Record<string, { scope: "Session" | "Allocation"; actions: Decision[] }> = {
  "Stuck session": { scope: "Session", actions: [["dropout", "Close as Dropout", "The supplier gets a dropout status. No revenue or supplier cost.", false, "Resolved"], ASK] },
  "Missing status": { scope: "Session", actions: [
    ["complete", "Set as Complete", "Counts a complete for the client and the supplier. Needs the client's confirmation in the note.", true, "Resolved"],
    ["terminate", "Set as Terminate", "The supplier gets a terminate status.", false, "Resolved"],
    ["quota", "Set as Quota Full", "The supplier gets a quota full status.", false, "Resolved"],
    ["dropout", "Set as Dropout", "The supplier gets a dropout status.", false, "Resolved"], ASK] },
  "Invalid redirect": { scope: "Session", actions: [
    ["accept", "Accept as Complete", "Counts the complete although the signature failed. Needs a reason.", true, "Resolved"],
    ["terminate", "Accept as Terminate", "The supplier gets a terminate status.", false, "Resolved"],
    ["reject", "Reject as Security Term", "Treated as a tampered redirect. The supplier gets a security term.", false, "Resolved"]] },
  "Unresolved transaction": { scope: "Session", actions: [
    ["resend", "Ask the client to confirm again", "Requests the server-to-server confirmation again; stays as Waiting on Client.", false, "Waiting on Client"],
    ["confirm", "Mark as Complete", "The client confirmed another way. Sends the supplier postback. Needs a note.", true, "Resolved"],
    ["reverse", "Reverse the Complete", "Not a complete after all. The supplier gets a terminate status. Needs a note.", true, "Resolved"]] },
  "Fallback overuse": { scope: "Allocation", actions: ALLOC },
  "No-match spike": { scope: "Allocation", actions: ALLOC },
  "Allocation cap reached": { scope: "Allocation", actions: ALLOC },
  "Split drift": { scope: "Allocation", actions: ALLOC },
  "Blocked traffic": { scope: "Allocation", actions: ALLOC },
};
export const AEX_OUTCOME: Record<string, string> = { dropout: "Dropout", complete: "Complete", terminate: "Terminate", quota: "Quota Full", accept: "Complete", reject: "Security term", confirm: "Complete", reverse: "Terminate" };
export const AEX_SEVS = ["Critical", "High", "Medium", "Low"];
export const AEX_SEV_TONE: Record<string, "danger" | "warning" | "info" | "neutral"> = { Critical: "danger", High: "warning", Medium: "info", Low: "neutral" };
export const AEX_STATE_TONE: Record<string, "info" | "neutral" | "success"> = { Open: "info", "Waiting on Client": "neutral", Resolved: "success" };
export const AEX_STATES = [{ value: "Open", label: "Open" }, { value: "Waiting on Client", label: "Waiting on Client" }, { value: "Resolved", label: "Resolved" }, { value: "all", label: "All" }];
/** decisions shown for an exception: no "stays Waiting on Client" step when it is already waiting */
export const decisionsOf = (cat: string, status: string) => (AEX_CATS[cat]?.actions ?? []).filter((a) => !(status === "Waiting on Client" && a[4] === "Waiting on Client"));
export const spanText = (m: number) => (m < 60 ? `${m} min` : m < 2880 ? `${(m / 60).toFixed(1).replace(".0", "")} h` : `${Math.round(m / 1440)} days`);
/** where an exception is fixed: the session in Routing History, else the survey's allocation, else traffic */
export const linkOf = (x: { session: string | null; surveyId: number | null }) =>
  x.session ? { href: `/routing/history?session=${x.session}`, label: "Routing History" } : x.surveyId ? { href: `/routing/supplier-allocation?id=${x.surveyId}`, label: "Supplier Allocation" } : { href: "/routing/traffic", label: "Traffic Distribution" };
