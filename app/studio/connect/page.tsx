"use client";

import { useEffect, useState } from "react";

import { SignInButtons } from "@/components/application/site/auth-button";
import { pill } from "@/components/application/site/site-ui";
import { Logo } from "@/components/foundations/brand/logo";

/**
 * Where Panelo Studio sends you to sign in: GitHub or Google, as on /account, then one click hands the signed-in
 * account to the Studio running on your machine (see /api/studio/connect). The port and nonce come from Studio.
 */
export default function StudioConnectPage() {
  const [link, setLink] = useState<{ port: string; state: string } | null>(null);
  const [email, setEmail] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const port = q.get("port") ?? "";
    const state = q.get("state") ?? "";
    setLink(/^\d{4,5}$/.test(port) && /^[A-Za-z0-9_-]{16,128}$/.test(state) ? { port, state } : null);
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s: { user?: { email?: string } } | null) => setEmail(s?.user?.email ?? null))
      .catch(() => setEmail(null));
  }, []);

  return (
    <main className="flex min-h-svh items-center justify-center px-6 py-16">
      <div className="w-full max-w-[400px]">
        <Logo size={28} />
        <h1 className="mt-6 text-site-heading text-site-ink">Connect Panelo Studio</h1>
        {email === undefined ? (
          <div aria-hidden className="mt-8 h-[120px]" />
        ) : !link ? (
          <p className="mt-3 text-site-body text-site-muted">This link is missing Studio&apos;s details. Start Studio again with `npx panelo-studio` and use the link it opens.</p>
        ) : email ? (
          <>
            <p className="mt-3 text-site-body text-pretty text-site-muted">Studio on this computer will use your Panelo account, {email}. It edits your code with your own coding agent; your code stays on your machine.</p>
            <form method="post" action="/api/studio/connect" className="mt-8">
              <input type="hidden" name="port" value={link.port} />
              <input type="hidden" name="state" value={link.state} />
              <button type="submit" className={pill("primary", "lg", "w-full")}>
                Connect Studio
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="mt-3 text-site-body text-pretty text-site-muted">Sign in to start editing. Studio is free; Panelo Pro adds the Pro library and Commit &amp; PR.</p>
            <SignInButtons callbackUrl={`/studio/connect?port=${link.port}&state=${link.state}`} className="mt-8" />
          </>
        )}
      </div>
    </main>
  );
}
