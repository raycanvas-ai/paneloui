import { capture } from "@/lib/server/analytics";
import { limited } from "@/lib/server/dodo";
import { licenseForKey } from "@/lib/server/licenses";
import { readStudioToken } from "@/lib/server/studio";

// What Studio may report: a fixed list with flat, short values, so the endpoint can't become a free PostHog pipe.
const EVENTS = new Set(["studio_started", "studio_agent_run", "studio_shipped", "studio_pro_click"]);

/**
 * POST { event, props } from a Studio: usage that decides the plan (installs, agent runs, PRs, which Pro locks get
 * clicked). Only from a signed-in Studio (its token) or a Pro one (its licence key), credited to that person.
 */
export async function POST(request: Request) {
  if (limited("studio-event", request, 120)) return Response.json({ error: "Too many events." }, { status: 429 });
  const auth = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const claims = auth.startsWith("pnl_") ? null : readStudioToken(auth);
  const license = auth.startsWith("pnl_") ? await licenseForKey(auth) : null;
  const person = claims?.uid ?? license?.userId ?? license?.email;
  if (!person) return Response.json({ error: "Sign in to Panelo in Studio first." }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { event?: unknown; props?: unknown };
  const event = typeof body.event === "string" && EVENTS.has(body.event) ? body.event : null;
  if (!event) return Response.json({ error: "Unknown event." }, { status: 400 });
  const props: Record<string, string | number | boolean> = {};
  if (body.props && typeof body.props === "object") {
    for (const [k, v] of Object.entries(body.props).slice(0, 12)) {
      if (/^[a-z_]{1,32}$/.test(k) && (typeof v === "number" || typeof v === "boolean" || (typeof v === "string" && v.length <= 64))) props[k] = v;
    }
  }
  await capture(event, person, { ...props, pro: Boolean(license), source: "studio" }, { request });
  return Response.json({ ok: true });
}
