/** One row of a SQL latency histogram: `n` calls took `ms`. Lets percentiles be computed without loading every log. */
export type Bin = { ms: number | string; n: number | string };

/** Same nearest-rank percentile as percentile() in lib/metrics, over histogram rows. */
export function binPercentile(bins: Bin[], p: number) {
  const s = bins.map((b) => [Number(b.ms), Number(b.n)]).sort((a, b) => a[0] - b[0]);
  const total = s.reduce((t, [, n]) => t + n, 0);
  let rank = Math.min(total, Math.max(1, Math.ceil((p / 100) * total)));
  for (const [ms, n] of s) if ((rank -= n) <= 0) return ms;
  return 0;
}

export const binTotal = (rows: { n: number | string }[]) => rows.reduce((t, r) => t + Number(r.n), 0);

export function groupBy<T>(rows: T[], key: (r: T) => string) {
  const m = new Map<string, T[]>();
  for (const r of rows) { const k = key(r), a = m.get(k); if (a) a.push(r); else m.set(k, [r]); }
  return m;
}
