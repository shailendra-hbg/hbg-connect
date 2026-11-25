/* project-reports.php filter options (client-safe). */
export const REPORT_RANGES = [["7", "Last 7 Days"], ["30", "Last 30 Days"], ["ptd", "Project To Date"]] as const;
/** routing_events.outcome → HBG status */
export const OUTCOMES = [["complete", "Complete"], ["terminate", "Terminate"], ["overquota", "Quota Full"], ["blocked", "Security Terminate"]] as const;
