"use client";

import { useEffect, useRef, useState } from "react";
import { stage } from "@/lib/stage";
import { Coin } from "./coin";

/**
 * The coin vault: the whole home page lives inside the coin.
 *
 *   Intro    The closed coin spins in a slot above the wordmark.
 *   Open     Scrolling the first screen turns the coin face-on and grows it to fill the
 *            stage. Its struck face filters away and an iris opens onto the inside.
 *   Inside   Each further screen of scroll shows one "chamber" (section) inside the coin. The
 *            coin's edge is the navigation: chamber names are lettered round the rim, the rim
 *            turns so the current one sits under the pointer at 12 o'clock, and any name can be
 *            clicked to jump there.
 *
 * Scroll drives everything through CSS variables on the sticky stage, so React only re-renders
 * when the active chamber changes:
 *   --open   0 → 1 over the first screen
 *   --intro  1 → 0 (intro text fades out early)
 *   --rim    0 → 1 (DOM rim fades in as the 3D coin body fades out)
 *   --iris   0 → 1 (circular reveal of the inside)
 *
 * Hash links (/#listen, /#token …) scroll straight to the matching chamber.
 */

export type Chamber = {
  id: string;
  /** Short name lettered on the rim. */
  title: string;
  node: React.ReactNode;
  /** Bare chambers fill the face edge to edge (no padding), e.g. the split "two voices". */
  bare?: boolean;
};

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export function CoinVault({ intro, chambers }: { intro: React.ReactNode; chambers: Chamber[] }) {
  const vault = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const rim = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1); // -1 = coin still closed
  const activeRef = useRef(-1);
  const n = chambers.length;

  /** Scroll position (px from page top) that shows chamber i. */
  const offsetFor = (i: number) => {
    const el = vault.current;
    if (!el) return 0;
    return el.offsetTop + (i + 1) * window.innerHeight;
  };

  useEffect(() => {
    const v = vault.current;
    const s = sticky.current;
    if (!v || !s) return;
    let frame = 0;

    const measure = () => {
      const r = slot.current?.getBoundingClientRect();
      if (r) {
        stage.slotX = r.left + r.width / 2;
        stage.slotY = r.top + r.height / 2;
        stage.slotR = r.width / 2;
      }
      stage.D = rim.current?.offsetWidth ?? stage.D;
    };

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const t = -v.getBoundingClientRect().top / vh;
      const open = clamp(t);
      stage.open = open;
      s.style.setProperty("--open", open.toFixed(4));
      s.style.setProperty("--intro", clamp(1 - open * 3).toFixed(4));
      s.style.setProperty("--rim", clamp((open - 0.55) / 0.25).toFixed(4));
      s.style.setProperty("--iris", clamp((open - 0.5) / 0.35).toFixed(4));
      s.dataset.open = open > 0.62 ? "true" : "false";

      const next = open < 0.62 ? -1 : Math.round(clamp(t - 1, 0, n - 1));
      if (next !== activeRef.current) {
        activeRef.current = next;
        setActive(next);
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    // Deep links: /#token etc. land on that chamber.
    const jumpToHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const i = chambers.findIndex((c) => c.id === id);
      if (i >= 0) window.scrollTo({ top: offsetFor(i), behavior: "instant" as ScrollBehavior });
    };

    measure();
    update();
    jumpToHash();
    document.fonts?.ready.then(measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", jumpToHash);
    document.documentElement.classList.add("has-vault");
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", jumpToHash);
      document.documentElement.classList.remove("has-vault");
      cancelAnimationFrame(frame);
    };
    // chambers is static for the page's lifetime
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (i: number) => window.scrollTo({ top: offsetFor(i), behavior: "smooth" });
  const step = 360 / n;
  const turn = active < 0 ? 0 : -active * step;

  return (
    <section className="vault" ref={vault} style={{ height: `${(n + 2) * 100}svh` }} aria-label="Sotto">
      <div className="vault__sticky" ref={sticky} data-open="false">
        <Coin />

        <div className="intro">
          {intro}
          <div className="intro__slot" ref={slot} aria-hidden />
        </div>

        {/* The coin's edge: reeded metal, lettered with the chamber names. */}
        <div className="rim" ref={rim}>
          <div className="rim__reed" aria-hidden />
          <div className="rim__band" aria-hidden />
          <div className="rim__bevel" aria-hidden />
          <svg className="rim__letters" viewBox="0 0 1000 1000" aria-label="Sections">
            <defs>
              {/* Two laps of the same circle: labels sit on the second lap, so the one at 12 o'clock
                  can run back into the first lap instead of being cut where the path starts. */}
              <path id="rim-path" d="M 500,45 A 455,455 0 1,1 499.9,45 A 455,455 0 1,1 499.8,45" />
            </defs>
            <g className="rim__turn" style={{ transform: `rotate(${turn}deg)` }}>
              {chambers.map((c, i) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(i);
                  }}
                  data-active={i === active}
                  aria-current={i === active ? "true" : undefined}
                >
                  <text>
                    <textPath href="#rim-path" startOffset={`${50 + (i / n) * 50}%`} textAnchor="middle">
                      {String(i + 1).padStart(2, "0")} {c.title}
                    </textPath>
                  </text>
                </a>
              ))}
              {chambers.map((c, i) => (
                <line
                  key={`tick-${c.id}`}
                  x1="500"
                  y1="22"
                  x2="500"
                  y2="34"
                  className="rim__tick"
                  style={{ transform: `rotate(${(i + 0.5) * step}deg)` }}
                />
              ))}
            </g>
          </svg>
          <span className="rim__pointer" aria-hidden />
        </div>

        {/* The inside of the coin. */}
        <div className="face">
          {chambers.map((c, i) => (
            <div
              key={c.id}
              id={c.id}
              className={`chamber ${c.bare ? "chamber--bare" : ""}`}
              data-pos={i === active ? "here" : i < active ? "before" : "after"}
              aria-hidden={i !== active}
              inert={i !== active}
            >
              {c.node}
            </div>
          ))}
        </div>

        <div className="vault__steps label" data-hidden={active < 0}>
          <button type="button" onClick={() => go(Math.max(0, active - 1))} disabled={active <= 0} aria-label="Previous section">
            ↑
          </button>
          <span>
            {String(Math.max(active, 0) + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => go(Math.min(n - 1, active + 1))} disabled={active >= n - 1} aria-label="Next section">
            ↓
          </button>
        </div>
      </div>

      {/* One snap point per screen, so each flick of the wheel settles on a chamber. */}
      <div className="vault__marks" aria-hidden>
        {Array.from({ length: n + 1 }, (_, i) => (
          <i key={i} style={{ top: `${i * 100}svh` }} />
        ))}
      </div>
    </section>
  );
}
