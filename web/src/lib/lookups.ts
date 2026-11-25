import "server-only";
import { asc, eq } from "drizzle-orm";
import { db, users, clients, suppliers, projects, surveys, integrations, roles } from "@/db";

type Opt = { value: string; label: string };

export async function userOptions(): Promise<Opt[]> {
  const r = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.status, "active")).orderBy(asc(users.name));
  return r.map((x) => ({ value: String(x.id), label: x.name }));
}
export async function clientOptions(): Promise<Opt[]> {
  const r = await db.select({ id: clients.id, name: clients.name, code: clients.code }).from(clients).orderBy(asc(clients.name));
  return r.map((x) => ({ value: String(x.id), label: `${x.name} (${x.code})` }));
}
export async function supplierOptions(): Promise<Opt[]> {
  const r = await db.select({ id: suppliers.id, name: suppliers.name, code: suppliers.code }).from(suppliers).orderBy(asc(suppliers.name));
  return r.map((x) => ({ value: String(x.id), label: `${x.name} (${x.code})` }));
}
export async function projectOptions(): Promise<Opt[]> {
  const r = await db.select({ id: projects.id, name: projects.name, code: projects.code }).from(projects).orderBy(asc(projects.name));
  return r.map((x) => ({ value: String(x.id), label: `${x.name} (${x.code})` }));
}
export async function surveyOptions(): Promise<Opt[]> {
  const r = await db.select({ id: surveys.id, name: surveys.name, code: surveys.code }).from(surveys).orderBy(asc(surveys.code));
  return r.map((x) => ({ value: String(x.id), label: `${x.code} · ${x.name}` }));
}
export async function integrationOptions(): Promise<Opt[]> {
  const r = await db.select({ id: integrations.id, name: integrations.name }).from(integrations).orderBy(asc(integrations.name));
  return r.map((x) => ({ value: String(x.id), label: x.name }));
}
export async function roleOptions(): Promise<Opt[]> {
  const r = await db.select({ id: roles.id, name: roles.name }).from(roles).orderBy(asc(roles.id));
  return r.map((x) => ({ value: String(x.id), label: x.name }));
}
/** id → name map for users (owner columns) */
export async function userNames() {
  const r = await db.select({ id: users.id, name: users.name }).from(users);
  return new Map(r.map((x) => [x.id, x.name]));
}
