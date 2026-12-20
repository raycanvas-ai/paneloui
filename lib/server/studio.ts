import { createHmac, timingSafeEqual } from "node:crypto";

// Panelo Studio's sign-in token: who connected a Studio, signed by the site so it can't be made up. Stateless
// (no table): `<payload>.<hmac>`, the payload base64url JSON. The key is AUTH_SECRET under its own label, so a
// Studio token can never pass for an Auth.js value or the other way round.
type StudioClaims = { uid: string; email: string; iat: number };

const sign = (payload: string) => {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  return createHmac("sha256", `panelo-studio:${secret}`).update(payload).digest("base64url");
};

export function studioToken(uid: string, email: string): string {
  const payload = Buffer.from(JSON.stringify({ uid, email, iat: Math.floor(Date.now() / 1000) } satisfies StudioClaims)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readStudioToken(token: string): StudioClaims | null {
  const [payload, mac, extra] = token.split(".");
  if (!payload || !mac || extra !== undefined || token.length > 1024) return null;
  const want = Buffer.from(sign(payload));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString()) as StudioClaims;
    return typeof claims.uid === "string" && typeof claims.email === "string" ? claims : null;
  } catch {
    return null;
  }
}
