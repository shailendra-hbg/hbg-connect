/** Quality band from the measured quality score. */
export const qualityBand = (score: number) => (score >= 92 ? "good" : score >= 85 ? "watch" : "risk");
