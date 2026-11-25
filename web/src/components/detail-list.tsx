/* .detail-label (9px uppercase grey) above a navy value, two columns */
export function DetailList({ items, cols = 2 }: { items: [string, React.ReactNode][]; cols?: 1 | 2 }) {
  return (
    <dl className={cols === 2 ? "grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2" : "grid grid-cols-1 gap-y-4"}>
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="mb-[3px] text-[9px] font-bold uppercase tracking-[.3px] text-[#9298a2]">{k}</dt>
          <dd className="break-words text-xs font-medium text-heading">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* .detail-list / .detail-row: label (40%) and value (60%) side by side, rows split by a hairline */
export function DetailRows({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl>
      {items.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-2.5 border-b border-[#edf0f3] py-2.5 text-[10px] last:border-b-0">
          <dt className="mb-[3px] w-2/5 text-[9px] font-bold uppercase tracking-[.3px] text-[#9298a2]">{k}</dt>
          <dd className="w-3/5 break-words text-[11px] font-medium text-[#565d68] [&_a]:text-primary [&_a:hover]:text-gold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
