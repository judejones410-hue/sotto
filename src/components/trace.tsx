"use client";

import { useEffect, useRef } from "react";

/**
 * The trace above the Listen results: a waveform that shows how loud a wallet is, without sound.
 *
 *   idle      a near-flat line, barely breathing: nothing heard yet
 *   loading   a sweep runs left to right and the bars it passes flicker up: listening
 *   done      the bars spring into the wallet's own shape and settle with a slight overshoot.
 *             Each transaction is a spike at its place in time (oldest left, newest right), the
 *             wallet's balance, holdings and contacts raise the floor, and the address seeds the
 *             fine grain, so every wallet has its own print. A public wallet is spiky and loud;
 *             an empty one stays almost flat.
 *   error     back to flat
 *
 * How loud it is gets a dynamics marking (ppp … ff), the same language as the two voices.
 * Bars are SVG rects moved directly from a rAF loop, so React renders the strip only once.
 */

export type Heard = {
  address: string;
  sol: number;
  tokenAccounts: number;
  transactions: { time: number | null }[];
  counterparties: string[];
};

const BARS = 64;

const MARKS = [
  { at: 0.08, mark: "ppp", word: "almost silent" },
  { at: 0.2, mark: "pp", word: "very quiet" },
  { at: 0.34, mark: "p", word: "quiet" },
  { at: 0.48, mark: "mp", word: "fairly quiet" },
  { at: 0.62, mark: "mf", word: "fairly loud" },
  { at: 0.8, mark: "ƒ", word: "loud" },
  { at: 2, mark: "ƒƒ", word: "very loud" },
];

/** 0–1: how much an ordinary wallet gives away. History counts most, then who it deals with. */
export function loudness(w: Heard): number {
  const history = Math.min(1, w.transactions.length / 10);
  const contacts = Math.min(1, w.counterparties.length / 8);
  const holdings = Math.min(1, w.tokenAccounts / 10);
  const balance = Math.min(1, Math.log10(1 + w.sol) / 3);
  return Math.min(1, 0.38 * history + 0.27 * contacts + 0.17 * holdings + 0.18 * balance);
}

export function dynamicFor(score: number) {
  return MARKS.find((m) => score < m.at)!;
}

/** A small seeded PRNG, so the same address always draws the same grain. */
function seeded(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** The resting shape of a wallet: one height (0–1) per bar. */
function shapeOf(w: Heard): number[] {
  const score = loudness(w);
  const rand = seeded(w.address);
  const times = w.transactions.map((t, i) => t.time ?? i);
  const lo = Math.min(...times);
  const hi = Math.max(...times);
  // Transactions arrive newest first. Place each half by its order and half by its time, so a
  // burst still spreads out but real gaps in activity still show; evenly when times are missing.
  const spikes = times.map((t, i) => {
    const order = 1 - i / Math.max(1, times.length - 1);
    const when = hi > lo ? (t - lo) / (hi - lo) : order;
    return 0.06 + (0.5 * order + 0.5 * when) * 0.88;
  });
  const floor = 0.03 + score * 0.22;
  return Array.from({ length: BARS }, (_, b) => {
    const x = (b + 0.5) / BARS;
    let h = floor * (0.5 + rand());
    for (const s of spikes) h += (0.35 + 0.6 * score) * Math.exp(-(((x - s) / 0.022) ** 2)) * (0.75 + rand() * 0.25);
    return Math.min(1, h);
  });
}

export function Trace({ state, heard }: { state: "idle" | "loading" | "done" | "error"; heard: Heard | null }) {
  const svg = useRef<SVGSVGElement>(null);
  const live = useRef({ state, target: new Array<number>(BARS).fill(0.02) });

  // New state or result: set the targets the loop springs toward.
  useEffect(() => {
    live.current.state = state;
    live.current.target = state === "done" && heard ? shapeOf(heard) : new Array<number>(BARS).fill(0.02);
  }, [state, heard]);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const rects = Array.from(el.querySelectorAll<SVGRectElement>("rect.trace__bar"));
    const sweep = el.querySelector<SVGLineElement>(".trace__sweep")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const h = new Array<number>(BARS).fill(0.02);
    const v = new Array<number>(BARS).fill(0);
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const { state, target } = live.current;
      const head = (t / 1.15) % 1; // the sweep's position while loading

      for (let i = 0; i < BARS; i++) {
        const x = (i + 0.5) / BARS;
        let want = target[i];
        if (state === "idle") want = 0.03 + 0.02 * Math.sin(t * 1.3 + i * 0.35);
        if (state === "loading") {
          const near = Math.max(0, 1 - Math.abs(x - head) / 0.09);
          want = 0.04 + near * (0.25 + 0.6 * Math.abs(Math.sin(t * 23 + i * 2.1)));
        }
        if (reduced) h[i] = want;
        else {
          // A lightly underdamped spring: bars overshoot a touch and settle, like a meter needle.
          v[i] += ((want - h[i]) * 170 - v[i] * 13) * dt;
          h[i] += v[i] * dt;
        }
        const height = Math.max(0.6, Math.min(1, Math.max(0, h[i])) * 46);
        rects[i].setAttribute("y", (24 - height / 2).toFixed(2));
        rects[i].setAttribute("height", height.toFixed(2));
      }
      sweep.style.opacity = state === "loading" ? "1" : "0";
      sweep.setAttribute("x1", (head * 320).toFixed(1));
      sweep.setAttribute("x2", (head * 320).toFixed(1));
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const read = state === "done" && heard ? dynamicFor(loudness(heard)) : null;
  return (
    <figure className="trace" data-state={state}>
      <svg ref={svg} viewBox="0 0 320 48" preserveAspectRatio="none" aria-hidden>
        <line x1="0" y1="24" x2="320" y2="24" className="trace__axis" />
        {Array.from({ length: BARS }, (_, i) => (
          <rect key={i} className="trace__bar" x={i * 5 + 1.25} y="23.5" width="2.5" height="1" />
        ))}
        <line className="trace__sweep" x1="0" y1="0" x2="0" y2="48" />
      </svg>
      <figcaption className="trace__read label">
        {read ? (
          <>
            <span>
              Reads <b className="dyn">{read.mark}</b> {read.word}
            </span>
            <span className="faint">
              {read.mark.startsWith("pp") ? (
                "Quiet already; Hushed keeps it so"
              ) : (
                <>
                  Hushed, it would read <span className="dyn">pp</span>
                </>
              )}
            </span>
          </>
        ) : (
          <>
            <span>{state === "loading" ? "Listening…" : state === "error" ? "Nothing heard" : "Waiting for a wallet"}</span>
            <span className="faint">oldest → newest</span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
