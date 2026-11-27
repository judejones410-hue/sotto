"use client";

import { useEffect, useRef, useState } from "react";
import { DYNAMICS, ENTERED_KEY, getMode, setMode, type Mode } from "@/lib/mode";

/**
 * The entry sequence, once per browser session.
 *
 *   count  A lone 000→100 counter slides left to right across a black field (after
 *          daikifujita.com). A line of type runs under it, and every letter the counter passes
 *          is struck out with a solid bar: the site lowers its voice before it says a word.
 *   gate   Two doors, one per voice: [ ƒ ENTER ALOUD ]  [ pp ENTER HUSHED ].
 *          The choice sets the theme for the whole visit (it can be changed later in the header).
 *   exit   The black field splits along the counter's line and slides away top and bottom.
 *
 * Passing the gate writes ENTERED_KEY to sessionStorage; the boot script in <head> reads it on the
 * next load and hides this component with CSS before first paint, so it never flashes.
 */

type Phase = "count" | "gate" | "exit" | "gone";

const LINE = "SOTTO VOCE — IN A LOWERED VOICE — PAY WITHOUT BEING OVERHEARD — ";
const DURATION = 2600;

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
  const root = useRef<HTMLDivElement>(null);

  // Count up. Skipped entirely when this session has already entered.
  useEffect(() => {
    if (document.documentElement.dataset.entered === "1") {
      setPhase("gone");
      return;
    }
    document.documentElement.style.overflow = "hidden";

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setP(1);
      setPhase("gate");
      return;
    }

    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const value = progressAt(now - start);
      setP(value);
      if (now - start < DURATION) frame = requestAnimationFrame(step);
      else setTimeout(() => setPhase("gate"), 380);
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
    try {
      sessionStorage.setItem(ENTERED_KEY, "1");
    } catch {
      // Storage blocked: the loader will simply play again next visit.
    }
    setPhase("exit");
    // Let the page start its entrance while the shutters are still opening.
    setTimeout(() => {
      document.documentElement.dataset.entered = "1";
      document.documentElement.style.overflow = "";
      window.dispatchEvent(new Event("sotto:entered"));
    }, 450);
    setTimeout(() => setPhase("gone"), 1200);
  }

  if (phase === "gone") return null;

  const letters = [...LINE];
  const count = String(Math.round(p * 100)).padStart(3, "0");

  return (
    <div className="loader" data-phase={phase} ref={root} role="dialog" aria-modal="true" aria-label="Entering Sotto">
      <div className="loader__half loader__half--top" />
      <div className="loader__half loader__half--bottom" />

      <div className="loader__stage">
        <span className="loader__corner" style={{ top: 20, left: "var(--gutter)" }}>
          Sotto / N°001
        </span>
        <span className="loader__corner" style={{ top: 20, right: "var(--gutter)" }}>
          Solana · mainnet
        </span>
        <span className="loader__corner" style={{ bottom: 20, left: "var(--gutter)" }}>
          {phase === "count" ? "Establishing a quiet line" : "Line is quiet"}
        </span>

        <div className="loader__track" style={{ "--p": p } as React.CSSProperties}>
          <span className="loader__count" aria-live="off">
            {count}
          </span>
          <div className="loader__line" aria-hidden>
            {letters.map((ch, i) => (
              <i key={i} data-redacted={ch !== " " && (i + 0.5) / letters.length < p}>
                {ch === " " ? " " : ch}
              </i>
            ))}
          </div>
        </div>

        <div className="loader__gate">
          <p>Choose a voice. You can change it at any time.</p>
          <div className="loader__doors">
            {(["aloud", "hushed"] as const).map((voice) => (
              <button key={voice} type="button" className="door" data-voice={voice} onClick={() => enter(voice)}>
                <span className="door__bracket">[</span>
                <span className="dyn">{DYNAMICS[voice].mark}</span>
                Enter {DYNAMICS[voice].label}
                <span className="door__bracket">]</span>
              </button>
            ))}
          </div>
          <p>
            <span className="dyn" style={{ textTransform: "none", fontSize: 13 }}>ƒ</span> aloud — public, like any wallet
            &nbsp;·&nbsp; <span className="dyn" style={{ textTransform: "none", fontSize: 13 }}>pp</span> hushed — off the record
          </p>
        </div>

        {phase === "count" && (
          <button type="button" className="loader__skip" onClick={() => setPhase("gate")}>
            Skip ↘
          </button>
        )}
      </div>
    </div>
  );
}
