/* .score-circle: 105px ring with the score (and an optional caption inside) */
export function ScoreCircle({ score, label }: { score: number; label?: string }) {
  return (
    <div className="mx-auto mb-[13px] flex size-[105px] flex-col items-center justify-center rounded-full border-8 border-[#dff5e9] bg-white text-[#148d54]">
      <div className={label ? "text-xs font-extrabold leading-none" : "text-[22px] font-extrabold leading-none"}>{score.toFixed(1)}</div>
      {label && <div className="mt-[5px] text-[9px] font-bold text-[#8d95a7]">{label}</div>}
    </div>
  );
}

/* .mini-stat */
export function MiniStat({ value, label, sub }: { value: React.ReactNode; label: string; sub?: string }) {
  return (
    <div className="rounded-[7px] border border-[#edf0f4] bg-[#fafcfe] p-2.5 text-center">
      <div className="text-[15px] font-bold text-primary">{value}</div>
      <div className="mt-[3px] text-[9px] text-[#969eae]">{label}</div>
      {sub && <div className="text-[9px] text-[#b0b6c3]">{sub}</div>}
    </div>
  );
}
