"use client";

import { useEffect, useRef, useState } from "react";
import { DYNAMICS, ENTERED_KEY, getMode, setMode, type Mode } from "@/lib/mode";

/**
 * The entry sequence, once per browser session.
 *
 *   count  A black field (after primal-instinct.net). In the middle, one glyph morphs through the
 *          dynamics marks, ppp → fff, as the site warms up; round it, a ring of ghost wordmarks
 *          turns slowly. A small counter at the foot runs 000 → 100 (after daikifujita.com).
 *   gate   The glyph settles and two doors appear, one per voice: [ ƒ ENTER ALOUD ]  [ pp ENTER
 *          HUSHED ]. Pointing at a door shows its mark. The choice sets the theme for the visit
 *          (it can be changed later in the header).
 *   exit   The ring flies outward and the black lifts while the coin scene dollies in behind.
 *
 * Passing the gate writes ENTERED_KEY to sessionStorage; the boot script in <head> reads it on the
 * next load and hides this component with CSS before first paint, so it never flashes.
 */

type Phase = "count" | "gate" | "exit" | "gone";

const MARKS = ["ppp", "pp", "p", "mp", "mf", "f", "ff", "fff"];
const DURATION = 2800;

/** Eased progress with two short stalls, so it reads like real loading rather than a tween. */
function progressAt(t: number): number {
  const x = Math.min(1, t / DURATION);
  const eased = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const stall = Math.sin(x * Math.PI * 3) * 0.018;
  return Math.max(0, Math.min(1, eased + stall * (1 - x)));
}

export function Loader() {
  const [phase, setPhase] = useState<Phase>("count");
  const [p, setP] = useState(0);
  const [glyph, setGlyph] = useState("ppp");
  const root = useRef<HTMLDivElement>(null);

  // Count up and morph the glyph. Skipped entirely when this session has already entered.
  useEffect(() => {
    if (document.documentElement.dataset.entered === "1") {
      setPhase("gone");
      return;
    }
    document.documentElement.style.overflow = "hidden";

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setP(1);
      setGlyph(DYNAMICS[getMode()].mark);
      setPhase("gate");
      return;
    }

    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const value = progressAt(now - start);
      setP(value);
      // Swells from ppp to fff as it loads, flickering between neighbours on the way.
      const base = Math.floor(value * (MARKS.length - 1));
      setGlyph(MARKS[Math.min(MARKS.length - 1, base + (Math.floor(now / 150) % 2))]);
      if (now - start < DURATION) frame = requestAnimationFrame(step);
      else
        setTimeout(() => {
          setGlyph(DYNAMICS[getMode()].mark);
          setPhase("gate");
        }, 300);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Keyboard: Enter takes the saved voice, A / H pick one.
  useEffect(() => {
    if (phase !== "gate") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") enter(getMode());
      else if (e.key.toLowerCase() === "a") enter("aloud");
      else if (e.key.toLowerCase() === "h") enter("hushed");
    };
    window.addEventListener("keydown", onKey);
    root.current?.querySelector<HTMLButtonElement>(`[data-voice="${getMode()}"]`)?.focus({ preventScroll: true });
    return () => window.removeEventListener("keydown", onKey);
  });

  function enter(mode: Mode) {
    if (phase === "exit" || phase === "gone") return;
    setMode(mode);
    setGlyph(DYNAMICS[mode].mark);
    try {
      sessionStorage.setItem(ENTERED_KEY, "1");
    } catch {
      // Storage blocked: the loader will simply play again next visit.
    }
    setPhase("exit");
    // Start the page's entrance while the black is still lifting.
    setTimeout(() => {
      document.documentElement.dataset.entered = "1";
      document.documentElement.style.overflow = "";
      window.dispatchEvent(new Event("sotto:entered"));
    }, 350);
    setTimeout(() => setPhase("gone"), 1400);
  }

  if (phase === "gone") return null;

  return (
    <div className="loader" data-phase={phase} ref={root} role="dialog" aria-modal="true" aria-label="Entering Sotto">
      <div className="loader__ring" aria-hidden style={{ "--p": p } as React.CSSProperties}>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties}>
            Sotto
          </span>
        ))}
      </div>

      <div className="loader__glyph" aria-hidden>
        <span key={glyph}>{glyph}</span>
      </div>

      <span className="loader__corner" style={{ top: 20, left: "var(--gutter)" }}>
        Sotto / N°001
      </span>
      <span className="loader__corner" style={{ top: 20, right: "var(--gutter)" }}>
        Solana · mainnet
      </span>

      <div className="loader__gate">
        <div className="loader__doors">
          {(["aloud", "hushed"] as const).map((voice) => (
            <button
              key={voice}
              type="button"
              className="door"
              data-voice={voice}
              onClick={() => enter(voice)}
              onPointerEnter={() => setGlyph(DYNAMICS[voice].mark)}
              onFocus={() => setGlyph(DYNAMICS[voice].mark)}
            >
              <span className="door__bracket">[</span>
              <span className="dyn">{DYNAMICS[voice].mark}</span>
              Enter {DYNAMICS[voice].label}
              <span className="door__bracket">]</span>
            </button>
          ))}
        </div>
        <p>
          <span className="dyn">ƒ</span> aloud — public, like any wallet &nbsp;·&nbsp; <span className="dyn">pp</span> hushed — off the
          record
        </p>
      </div>

      <span className="loader__status" aria-live="off">
        {phase === "count" ? (
          <>
            Loading <b>{String(Math.round(p * 100)).padStart(3, "0")}</b>
          </>
        ) : (
          "Choose a voice"
        )}
      </span>

      {phase === "count" && (
        <button type="button" className="loader__skip" onClick={() => setPhase("gate")}>
          Skip ↘
        </button>
      )}
    </div>
  );
}
