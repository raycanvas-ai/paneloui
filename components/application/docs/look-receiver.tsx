"use client";

import { useEffect } from "react";

import { applyLook, LOOK_APPLIED, LOOK_MESSAGE, LOOK_READY, lookById, preloadLookFonts, type Custom, type LookId, type LookMessage } from "@/components/application/docs/looks";

/** Inside /preview: wears the look the parent page sends (the parent does the cross-fade), or `?look=&radius=&font=` full screen. */
export function LookReceiver() {
  useEffect(() => {
    const root = document.documentElement;
    const baseDark = root.classList.contains("dark");
    let worn = JSON.stringify([null, {}]);
    const apply = (id: LookId | null, c: Custom = {}) => {
      const key = JSON.stringify([id, c]);
      if (key === worn) return;
      worn = key;
      // Transitions off for the swap, so every element lands on the new look in the same frame.
      root.setAttribute("data-look-switching", "");
      applyLook(root, id, baseDark, c);
      void getComputedStyle(root).color;
      requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute("data-look-switching")));
    };

    // customVars only turns known values into CSS, so a shared link can't inject any.
    const q = new URLSearchParams(window.location.search);
    const fromUrl = Object.fromEntries(["radius", "font"].flatMap((k) => (q.get(k) ? [[k, q.get(k)]] : []))) as Custom;
    apply(lookById(q.get("look") as LookId | null)?.id ?? null, fromUrl);
    preloadLookFonts();

    const onMessage = (e: MessageEvent<LookMessage>) => {
      if (e.origin !== window.location.origin || e.data?.type !== LOOK_MESSAGE) return;
      apply(lookById(e.data.look)?.id ?? null, e.data.custom ?? {});
      (e.source as Window | null)?.postMessage({ type: LOOK_APPLIED }, e.origin);
    };
    window.addEventListener("message", onMessage);
    if (window.parent !== window) window.parent.postMessage({ type: LOOK_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return null;
}
