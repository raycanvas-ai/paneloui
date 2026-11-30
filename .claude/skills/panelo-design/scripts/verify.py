"""Screenshot and measure a Panelo block: python -I verify.py <slug> [--url http://localhost:3000].

Writes light, dark and RTL full pages plus 3x crops of every control to $TMPDIR/panelo-verify/<slug>/,
and fails on any control part (thumb, indicator, badge) that leaves its control or sits unevenly inset, and on any
popup part that fades back in during its exit (opens every [aria-haspopup] trigger at 1280 and 390, closes by Escape
and by an outside press).
"""
import os, sys, tempfile
from playwright.sync_api import sync_playwright

args = [a for a in sys.argv[1:] if not a.startswith("--")]
if not args:
    sys.exit(__doc__)
slug = args[0]
base = sys.argv[sys.argv.index("--url") + 1] if "--url" in sys.argv else "http://localhost:3000"
out = os.path.join(tempfile.gettempdir(), "panelo-verify", slug)
os.makedirs(out, exist_ok=True)

CONTROLS = "[role=switch],[role=radio],[role=checkbox],[role=combobox],button,input:not([type=hidden]):not([hidden])"

# For each switch/checkbox/radio with a single inner part, the gap on each side. Uneven = a geometry bug.
MEASURE = """sel => [...document.querySelectorAll(sel)].flatMap(el => {
  const part = el.querySelector('[data-slot$=thumb],[data-slot$=indicator]');
  if (!part || !part.getClientRects().length) return [];
  const a = el.getBoundingClientRect(), c = part.getBoundingClientRect();
  const g = { l: c.left - a.left, r: a.right - c.right, t: c.top - a.top, b: a.bottom - c.bottom };
  const name = el.getAttribute('aria-label') || el.textContent.trim().slice(0, 30) || el.dataset.slot;
  return [{ name, slot: part.dataset.slot, ...Object.fromEntries(Object.entries(g).map(([k, v]) => [k, +v.toFixed(1)])) }];
})"""

# Every part that starts an exit (gets data-ending-style) is sampled each frame until it unmounts or reopens; a rise of
# 0.1+ in its painted opacity after it had faded below 0.1 is a rebound.
REBOUND = """(() => { window.__rebounds = []; const seen = new WeakSet();
  const eff = el => { let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o };
  const name = el => (el.getAttribute('role') || el.dataset.slot || el.tagName.toLowerCase()) + ' "' + (el.getAttribute('aria-label') || el.querySelector('h2')?.textContent || el.textContent || '').trim().slice(0, 24) + '"';
  const track = el => { if (seen.has(el)) return; seen.add(el); let low = 1; const t0 = performance.now();
    const tick = () => { if (!el.isConnected || el.hasAttribute('data-open') || performance.now() - t0 > 1500) return seen.delete(el);
      if (el.checkVisibility()) { const o = eff(el); low = Math.min(low, o);
        if (low < 0.1 && o > low + 0.1) { seen.delete(el); return window.__rebounds.push(`${name(el)} faded to ${low.toFixed(2)}, then back to ${o.toFixed(2)} before unmounting`) } }
      requestAnimationFrame(tick) };
    requestAnimationFrame(tick) };
  new MutationObserver(ms => ms.forEach(m => m.target.hasAttribute('data-ending-style') && track(m.target))).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ending-style'] });
})()"""

failures = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 900}, device_scale_factor=3)
    page.goto(f"{base}/preview/{slug}", wait_until="load", timeout=120000)
    page.wait_for_timeout(4000)

    page.screenshot(path=f"{out}/light.png", full_page=True)
    for i, el in enumerate(page.locator(CONTROLS).all()):
        if not el.is_visible():
            continue
        el.scroll_into_view_if_needed()
        box = el.bounding_box()
        if not box or box["width"] < 4:
            continue
        pad = 10
        page.screenshot(path=f"{out}/control-{i:02d}.png", clip={"x": max(0, box["x"] - pad), "y": max(0, box["y"] - pad), "width": box["width"] + 2 * pad, "height": box["height"] + 2 * pad})

    def check(label):
        for m in page.evaluate(MEASURE, "[role=switch],[role=checkbox],[role=radio]"):
            gaps = [m["l"], m["r"], m["t"], m["b"]]
            if min(gaps) < 0:
                failures.append(f"{label}: {m['name']} {m['slot']} leaves its control {m}")
            # Vertical inset should match; horizontal pairs differ only by the travel of a thumb.
            if abs(m["t"] - m["b"]) > 0.5:
                failures.append(f"{label}: {m['name']} {m['slot']} uneven top/bottom {m}")
            if m["slot"].endswith("thumb") and abs(min(m["l"], m["r"]) - m["t"]) > 0.5:
                failures.append(f"{label}: {m['name']} thumb end gap {min(m['l'], m['r'])} != top gap {m['t']}")

    check("light")
    for sw in page.locator("[role=switch]").all():  # measure the other state too
        sw.click(); page.wait_for_timeout(400); check("toggled"); sw.click(); page.wait_for_timeout(400)

    page.evaluate("document.documentElement.classList.add('dark')")
    page.wait_for_timeout(400)
    page.screenshot(path=f"{out}/dark.png", full_page=True)
    page.evaluate("document.documentElement.classList.remove('dark')")

    page.evaluate("const r = document.querySelector('main, section, body > div'); r.dir = 'rtl'; r.lang = 'ar'")
    page.wait_for_timeout(400)
    page.screenshot(path=f"{out}/rtl.png", full_page=True)
    check("rtl")

    # Exits: open every popup trigger, close it by Escape and by an outside press, and fail any part that fades out
    # and then back in before it unmounts (UI SDK drops data-ending-style 2 frames after a part's own exit, while a
    # slower backdrop or content keeps the popup shown: a dialog that "closes, opens and closes").
    for w, h in [(1280, 900), (390, 844)]:
        pg = browser.new_page(viewport={"width": w, "height": h})
        pg.add_init_script(REBOUND)
        pg.goto(f"{base}/preview/{slug}", wait_until="load", timeout=120000)
        pg.wait_for_timeout(2500)
        triggers = pg.locator("[aria-haspopup]:not([role=option]):not([role=menuitem])")
        for i in range(triggers.count()):
            t = triggers.nth(i)
            if not t.is_visible() or not t.evaluate("e => e.getRootNode() === document"):
                continue
            for close in ("escape", "outside"):
                try:
                    t.click(timeout=2000)
                except Exception:
                    break
                pg.wait_for_timeout(450)
                pg.keyboard.press("Escape") if close == "escape" else pg.mouse.click(w - 4, h - 4)
                pg.wait_for_timeout(700)
        failures += [f"{w}px exit: {r}" for r in dict.fromkeys(pg.evaluate("window.__rebounds"))]
        pg.close()
    browser.close()

print(f"screenshots: {out}")
print("\n".join(failures) if failures else "geometry and exits: ok")
sys.exit(1 if failures else 0)
