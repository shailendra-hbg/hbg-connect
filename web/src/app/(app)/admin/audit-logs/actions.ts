"use server";

/* audit-logs.php Verify Log: walk the hash chain from the first entry. */

import { db } from "@/db";
import { assertPermission } from "@/lib/auth";
import { canDo } from "@/lib/permissions";
import { verifyChain } from "@/lib/audit-chain";

export async function verifyLog(): Promise<{ ok: boolean; checked: number; last: string; brokenAt?: number; error?: string }> {
  const user = await assertPermission("admin", "read");
  if (!canDo(user.permissions, "Audit.View")) return { ok: false, checked: 0, last: "", error: "You don't have permission to do that" };
  return verifyChain(db);
}
