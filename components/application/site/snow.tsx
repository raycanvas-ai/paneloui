"use client";

import { useEffect, useState, type CSSProperties } from "react";

import { saleOn } from "@/components/application/site/pricing";

type Flake = { fall: CSSProperties; dot: CSSProperties };

/**
 * A short, light snowfall each time the visitor arrives on the page that renders it, while the Christmas sale runs.
 * One fall, no loop: flakes start over a few seconds, drift down with a gentle sway, fade before the bottom, and
 * the layer removes itself after the last one.
 *
 * Depth sells it. Each flake gets a depth from far (small, faint, slow, softly blurred) to near (bigger, brighter,
 * faster), biased toward far, so most flakes sit back and a few drift close. Falling and swaying run on two nested
 * elements so the sideways ease never fights the steady fall. Transforms and opacity only, so it stays on the
 * compositor. Pointer-transparent, hidden from assistive tech, skipped under reduced motion. Flakes are built after
 * mount, so random positions never meet the server render.
 */
export function Snow() {
  const [flakes, setFlakes] = useState<Flake[] | null>(null);
  useEffect(() => {
    if (!saleOn() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const count = Math.round(Math.min(64, Math.max(24, innerWidth / 24)));
    let last = 0;
    const made = Array.from({ length: count }, (): Flake => {
      const depth = Math.random() ** 1.6;
      const size = 2 + depth * 3.5;
      const fall = 11 - depth * 5 + Math.random() * 1.5;
      const delay = Math.random() * 3.5;
      const sway = 2.5 + Math.random() * 2;
      last = Math.max(last, delay + fall);
      return {
        fall: { left: `${Math.random() * 100}%`, width: size, height: size, animationDuration: `${fall}s`, animationDelay: `${delay}s`, "--o": 0.45 + depth * 0.5 } as CSSProperties,
        dot: { animationDuration: `${sway}s`, animationDelay: `${-Math.random() * sway}s`, "--sway": `${6 + depth * 18}px`, filter: depth < 0.25 ? "blur(0.5px)" : undefined } as CSSProperties,
      };
    });
    setFlakes(made);
    const id = setTimeout(() => setFlakes(null), (last + 0.3) * 1000);
    return () => clearTimeout(id);
  }, []);
  if (!flakes) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {flakes.map((f, i) => (
        <span key={i} className="snow-flake" style={f.fall}>
          <span style={f.dot} className="bg-[rgb(176_198_228)] shadow-[0_0_4px_rgb(176_198_228/0.9)] dark:bg-white dark:shadow-[0_0_4px_rgb(255_255_255/0.5)]" />
        </span>
      ))}
    </div>
  );
}
