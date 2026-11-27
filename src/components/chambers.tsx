"use client";

/**
 * The interactive chambers that sit inside the open coin. Each is laid out for a circle:
 * centred, compact, sized in cqw (percent of the coin face) so it scales with the coin.
 */

import { useEffect, useState } from "react";
import { DYNAMICS, setMode, type Mode } from "@/lib/mode";
import { isAddress, shorten } from "@/lib/solana";
import { useMode } from "./use-mode";
import { Trace } from "./trace";

/* -------------------------------------------------------------------------------------------- */
/* II. Two voices: the face split down the middle, paper on the left, graphite on the right.     */

export function VoicesSplit() {
  const mode = useMode();
  const copy: Record<Mode, string> = {
    aloud: "An ordinary public transfer anyone can verify. For shops, payouts, anything on the record.",
    hushed: "Amount and people stay off the public record. Still settles on Solana.",
  };

  return (
    <div className="split">
      {(["aloud", "hushed"] as const).map((voice) => (
        <button
          key={voice}
          type="button"
          className={`split__half split__half--${voice}`}
          aria-pressed={mode === voice}
          onClick={() => setMode(voice)}
        >
          <span className="split__mark dyn">{DYNAMICS[voice].mark}</span>
          <span className="split__name">{DYNAMICS[voice].label}</span>
          <span className="split__copy">{copy[voice]}</span>
          <span className="split__state label">
            <span className="lamp" data-on={mode === voice} /> {mode === voice ? "Speaking now" : "Tap to switch"}
          </span>
        </button>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* IV. Movements: six numerals round an inner ring, the chosen one explained in the centre.      */

type Movement = { n: string; title: string; desc: string; status: string };

export function MovementsDial({ items }: { items: Movement[] }) {
  const [current, setCurrent] = useState(0);
  const [held, setHeld] = useState(false);

  // Drift round the dial on its own until someone points at it.
  useEffect(() => {
    if (held) return;
    const id = setInterval(() => setCurrent((c) => (c + 1) % items.length), 3200);
    return () => clearInterval(id);
  }, [held, items.length]);

  const item = items[current];
  return (
    <div className="dial" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
      {items.map((m, i) => {
        const angle = (i / items.length) * 360;
        return (
          <button
            key={m.n}
            type="button"
            className="dial__num"
            data-active={i === current}
            style={{ transform: `rotate(${angle}deg) translateY(-37cqw) rotate(${-angle}deg)` }}
            onClick={() => setCurrent(i)}
            onFocus={() => {
              setHeld(true);
              setCurrent(i);
            }}
            aria-label={`${m.n}. ${m.title}`}
          >
            {m.n}
          </button>
        );
      })}
      <div className="dial__centre" aria-live="polite">
        <span className="label faint">Movement {item.n} — {item.status}</span>
        <h3 className="c-title c-title--md">{item.title}</h3>
        <p className="c-text">{item.desc}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* VII. The score: four phases as four quarters of a ring.                                       */

type Phase = { name: string; tag: string; live: boolean; items: string[] };

export function ScoreRing({ phases }: { phases: Phase[] }) {
  const [current, setCurrent] = useState(0);
  // Four arcs with small gaps, drawn clockwise from 12 o'clock.
  const arc = (i: number) => {
    const r = 46;
    const a0 = ((i * 90 + 3 - 90) * Math.PI) / 180;
    const a1 = ((i * 90 + 87 - 90) * Math.PI) / 180;
    return `M ${50 + r * Math.cos(a0)} ${50 + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)}`;
  };
  const spots = ["score__q--tr", "score__q--br", "score__q--bl", "score__q--tl"];
  const p = phases[current];

  return (
    <div className="score-ring">
      <svg viewBox="0 0 100 100" className="score-ring__svg" aria-hidden>
        {phases.map((ph, i) => (
          <path key={ph.name} d={arc(i)} className="score-ring__arc" data-live={ph.live} data-active={i === current} />
        ))}
      </svg>
      {phases.map((ph, i) => (
        <button key={ph.name} type="button" className={`score__q ${spots[i]}`} data-active={i === current} onClick={() => setCurrent(i)} onMouseEnter={() => setCurrent(i)}>
          <span className="dyn">{["I", "II", "III", "IV"][i]}.</span> {ph.name}
          <span className="label faint"> · {ph.tag}</span>
        </button>
      ))}
      <div className="score-ring__centre">
        <span className="tag label">
          <span className="lamp" data-on={p.live} /> {p.tag}
        </span>
        <h3 className="c-title c-title--md">{p.name}</h3>
        <ul className="c-list label soft">
          {p.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* V. Listen: the exposure check, compact enough to sit inside the coin.                         */

type Exposure = {
  address: string;
  sol: number;
  tokenAccounts: number;
  transactions: { signature: string; time: number | null; ok: boolean }[];
  counterparties: string[];
};

export function ListenCompact() {
  const [address, setAddress] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<Exposure | null>(null);
  const [error, setError] = useState("");

  async function listen(e: React.FormEvent) {
    e.preventDefault();
    const value = address.trim();
    if (!isAddress(value)) {
      setState("error");
      setError("That is not a Solana address.");
      return;
    }
    setState("loading");
    setResult(null);
    try {
      const res = await fetch(`/api/exposure?address=${encodeURIComponent(value)}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Something went wrong.");
      setResult(body as Exposure);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  }

  return (
    <div className="listen-c">
      <form className="input-row" onSubmit={listen}>
        <label className="sr-only" htmlFor="listen-address">
          Solana address
        </label>
        <input
          id="listen-address"
          className="input"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Paste any Solana address"
          spellCheck={false}
          autoComplete="off"
        />
        <button className="btn btn--solid" type="submit" disabled={state === "loading"}>
          {state === "loading" ? "…" : "Listen"}
        </button>
      </form>

      <Trace state={state} heard={result} />

      {state === "error" && (
        <p className="label listen-c__note" role="alert">
          {error}
        </p>
      )}
      {state !== "done" && state !== "error" && (
        <p className="label faint listen-c__note">
          {state === "loading" ? "Reading the public record…" : "Public data only. Nothing signed, nothing stored."}
        </p>
      )}

      {state === "done" && result && (
        <div className="listen-c__out" aria-live="polite">
          <div className="listen-c__figs">
            <span>
              <b className="figure">{result.sol.toLocaleString("en-US", { maximumFractionDigits: 2 })}</b>
              <i className="label faint">SOL</i>
            </span>
            <span>
              <b className="figure">{result.tokenAccounts}</b>
              <i className="label faint">Holdings</i>
            </span>
            <span>
              <b className="figure">{result.counterparties.length}</b>
              <i className="label faint">Contacts</i>
            </span>
          </div>
          <ol className="listen-c__txs label">
            {result.transactions.slice(0, 3).map((tx) => (
              <li key={tx.signature}>
                <a className="link" href={`https://solscan.io/tx/${tx.signature}`} target="_blank" rel="noreferrer">
                  {shorten(tx.signature, 6, 6)}
                </a>
                <span className="faint">{tx.time ? new Date(tx.time * 1000).toISOString().slice(5, 16).replace("T", " ") : "pending"}</span>
              </li>
            ))}
            {result.transactions.length === 0 && <li className="faint">No history yet.</li>}
          </ol>
          <p className="label faint listen-c__note">All of it permanent. In Hushed, none of it would show.</p>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* IX. Questions: pick one, read one.                                                            */

export function FaqChamber({ items }: { items: { q: string; a: string }[] }) {
  const [current, setCurrent] = useState(0);
  return (
    <div className="faq-c">
      <ol className="faq-c__qs">
        {items.map((it, i) => (
          <li key={it.q}>
            <button type="button" data-active={i === current} onClick={() => setCurrent(i)}>
              <span className="faint">{String(i + 1).padStart(2, "0")}</span> {it.q}
            </button>
          </li>
        ))}
      </ol>
      <p className="faq-c__a" aria-live="polite">
        {items[current].a}
      </p>
    </div>
  );
}
