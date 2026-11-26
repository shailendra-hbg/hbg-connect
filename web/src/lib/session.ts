// Edge-safe JWT helpers (used by proxy.ts and server code)
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "hbg_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) throw new Error("AUTH_SECRET is missing or too short");
  return new TextEncoder().encode(secret);
}

/** sv = users.session_version when signed; End All Sessions bumps it */
export type SessionPayload = { uid: number; sv?: number };

export async function signSession(payload: SessionPayload, ttlSeconds = SESSION_TTL_SECONDS) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(key());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (typeof payload.uid !== "number") return null;
    return { uid: payload.uid, sv: typeof payload.sv === "number" ? payload.sv : undefined };
  } catch {
    return null;
  }
}
