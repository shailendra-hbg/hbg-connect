/* Runs once when the server starts. In production, stop at once with a clear message when a required setting
   is missing, instead of silently using localhost links or a weak secret. */

const REQUIRED: [name: string, check: (v: string) => string | null][] = [
  ["DATABASE_URL", (v) => (/^mysql:\/\//.test(v) ? null : "must be a mysql:// URL")],
  ["AUTH_SECRET", (v) => (v.length >= 32 && v !== "change-me" ? null : "must be a random value of at least 32 characters")],
  ["APP_URL", (v) => (/^https:\/\//.test(v) ? null : "must be the public https:// address of the admin app")],
  ["API_PUBLIC_URL", (v) => (/^https:\/\//.test(v) ? null : "must be the public https:// address of the API service")],
];

export function register() {
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_RUNTIME !== "nodejs") return;
  const problems = REQUIRED.flatMap(([name, check]) => {
    const v = process.env[name]?.trim() ?? "";
    const why = v ? check(v) : "is not set";
    return why ? [`${name} ${why}`] : [];
  });
  if (problems.length) throw new Error(`HBG Connect cannot start in production:\n  - ${problems.join("\n  - ")}\nSet these in web/.env.local (see .env.example).`);
}
