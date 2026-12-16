/** Days to keep API logs. Anything outside the 30–730 the admin allows falls back to 30, so a bad value never empties the table. */
export const retentionDays = (value: unknown) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 30 && n <= 730 ? n : 30;
};
