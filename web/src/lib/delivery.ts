export function deliveryOf(completes: number, required: number, end: Date | null) {
  const pct = required ? (completes / required) * 100 : 0;
  if (!completes) return { pct, label: "Not Started", tone: "neutral" as const };
  if (pct >= 100) return { pct, label: "Delivered", tone: "success" as const };
  const daysLeft = end ? (end.getTime() - Date.now()) / 86400000 : 30;
  if (daysLeft < 7 && pct < 75) return { pct, label: "At Risk", tone: "danger" as const };
  return { pct, label: "On Track", tone: "success" as const };
}
