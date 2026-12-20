import { after } from "next/server";

import { capture } from "@/lib/server/analytics";
import { getUser } from "@/lib/server/auth";
import { siteOrigin } from "@/lib/server/dodo";
import { studioToken } from "@/lib/server/studio";

/**
 * POST (form: port, state) from /studio/connect: hands a signed-in user's Studio its token. The browser is sent
 * back to Studio's own local server on 127.0.0.1 (the loopback redirect of RFC 8252), never anywhere else, so the
 * token only reaches the machine the user is on. `state` is Studio's per-launch nonce, checked on its side.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const port = Number(form?.get("port"));
  const state = String(form?.get("state") ?? "");
  if (!Number.isInteger(port) || port < 1024 || port > 65535 || !/^[A-Za-z0-9_-]{16,128}$/.test(state)) {
    return new Response("That Studio link isn't valid. Start Studio again and use the link it opens.", { status: 400 });
  }
  const user = await getUser(request).catch(() => null);
  if (!user?.email) return Response.redirect(`${siteOrigin(request)}/studio/connect?port=${port}&state=${state}`, 303);

  after(() => capture("studio_connected", user.id, { $set: { email: user.email, studio: true } }, { request }));
  const back = new URL(`http://127.0.0.1:${port}/auth/callback`);
  back.searchParams.set("state", state);
  back.searchParams.set("token", studioToken(user.id, user.email));
  back.searchParams.set("email", user.email);
  return Response.redirect(back.href, 303);
}
