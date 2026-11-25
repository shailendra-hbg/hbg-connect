import "server-only";
import { z } from "zod";

export type ActionState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> } | undefined;

/** Parse FormData with a zod schema; returns data or an ActionState with field errors. */
export function parseForm<T extends z.ZodType>(schema: T, formData: FormData):
  | { data: z.infer<T>; state?: undefined }
  | { data?: undefined; state: NonNullable<ActionState> } {
  const raw: Record<string, unknown> = {};
  for (const [k, v] of formData.entries()) {
    if (k.startsWith("$ACTION")) continue;
    raw[k] = typeof v === "string" ? v.trim() : v;
  }
  const res = schema.safeParse(raw);
  if (res.success) return { data: res.data };
  const fieldErrors: Record<string, string> = {};
  for (const issue of res.error.issues) {
    const k = String(issue.path[0] ?? "form");
    fieldErrors[k] ??= issue.message;
  }
  return { state: { error: "Please fix the highlighted fields.", fieldErrors } };
}

export function errorState(e: unknown): ActionState {
  const msg = e instanceof Error ? e.message : "Something went wrong";
  if (/Duplicate entry/i.test(msg)) return { error: "A record with that value already exists." };
  return { error: msg };
}

/** Common zod helpers for form inputs (all form values arrive as strings). */
export const zf = {
  str: (max = 200) => z.string().min(1, "Required").max(max),
  optStr: (max = 500) =>
    z.string().max(max).optional().transform((v) => (v ? v : null)),
  email: () => z.email("Enter a valid email"),
  optEmail: () =>
    z.union([z.literal(""), z.email("Enter a valid email")]).optional().transform((v) => (v ? v : null)),
  int: (min = 0) => z.coerce.number().int("Whole number").min(min),
  num: (min = 0) => z.coerce.number().min(min),
  optInt: () =>
    z.string().optional().transform((v) => (v ? Number(v) : null)).pipe(z.number().int().nullable()),
  date: () => z.string().optional().transform((v) => (v ? new Date(v) : null)),
  bool: () => z.string().optional().transform((v) => v === "on" || v === "true" || v === "1"),
  oneOf: <T extends readonly [string, ...string[]]>(vals: T) => z.enum(vals),
};
