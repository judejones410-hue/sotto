"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { stage } from "@/lib/stage";
import { onEntered, useMode } from "./use-mode";
import { DYNAMICS } from "@/lib/mode";
import { Coin } from "./coin";
import { Player } from "./player";
import { Clock } from "./clock";

/**
 * The home page is one screen: a console laid over the coin (after the dashboard on
 * primal-instinct.net). Nothing pages or scroll-jacks. Everything is reached from fixed controls:
 *
 *   readout   top left    live Solana slot and TPS, the token's state, the current voice
 *   deck      bottom      the pitch on the left; a carousel of feature cards on the right
 *                         (each one reframes the coin); a transport playing the score
 *   folio     right       a panel holding every section, one at a time, with its own tabs.
 *                         Opened by a card's "View more", the header links or a #hash.
 *
 * Deep links: /#listen, /#token … open the folio on that panel; closing it clears the hash.
 */

export type Panel = { id: string; title: string; node: React.ReactNode };
export type Feature = { panel: string; tag: string; title: React.ReactNode; art: Art };
type Art = "voices" | "listen" | "key" | "token" | "score";

export function Console({ pitch, features, panels }: { pitch: React.ReactNode; features: Feature[]; panels: Panel[] }) {
  const [card, setCard] = useState(0);
  const [held, setHeld] = useState(false);
  const [entered, setEntered] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const folio = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const show = useCallback(
    (id: string | null) => {
      const i = id ? panels.findIndex((p) => p.id === id) : -1;
      if (i < 0) {
        setOpen(null);
        if (location.hash) history.replaceState(null, "", location.pathname);
        return;
      }
      if (document.activeElement instanceof HTMLElement && !folio.current?.contains(document.activeElement))
        opener.current = document.activeElement;
      setOpen(i);
      if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
    },
    [panels],
  );

  // Hash links open the folio: on load, and whenever the header's /#… links are followed.
  useEffect(() => {
    const fromHash = () => show(decodeURIComponent(location.hash.slice(1)) || null);
    fromHash();
    window.addEventListener("hashchange", fromHash);
    document.documentElement.classList.add("is-console");
    return () => {
      window.removeEventListener("hashchange", fromHash);
      document.documentElement.classList.remove("is-console");
    };
  }, [show]);

  // Escape closes; focus goes into the folio when it opens and back to the opener when it closes.
  useEffect(() => {
    stage.folio = open !== null;
    if (open === null) {
      opener.current?.focus({ preventScroll: true });
      return;
    }
    folio.current?.querySelector<HTMLElement>(".folio__title")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && show(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, show]);

  useEffect(() => onEntered(() => setEntered(true)), []);

  // The carousel advances on its own (once past the loader) until someone points at it or the
  // folio is open.
  useEffect(() => {
    stage.shot = card;
    if (!entered || held || open !== null) return;
    const id = setTimeout(() => setCard((c) => (c + 1) % features.length), 6500);
    return () => clearTimeout(id);
  }, [card, entered, held, open, features.length]);

  const f = features[card];
  const p = open !== null ? panels[open] : null;

  return (
    <div className="console" data-folio={open !== null ? "open" : "closed"}>
      <Coin />
      <div className="console__vignette" aria-hidden />

      <div className="console__hud" inert={open !== null}>
        <Readout />

        <div className="deck">
          <div className="deck__pitch">{pitch}</div>

          <div className="card" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
            <button type="button" className="card__art" onClick={() => show(f.panel)} aria-label={`Open ${f.tag}`} key={`art-${card}`}>
              <FeatureArt kind={f.art} />
            </button>
            <div className="card__text" key={`text-${card}`}>
              <span className="card__tag label">{f.tag}</span>
              <button type="button" className="card__title" onClick={() => show(f.panel)}>
                {f.title}
              </button>
            </div>
            <div className="card__foot label">
              <div className="card__dots" role="tablist" aria-label="Features">
                {features.map((x, i) => (
                  <button key={x.panel} type="button" role="tab" aria-selected={i === card} aria-label={x.tag} onClick={() => setCard(i)} />
                ))}
              </div>
              <button type="button" className="card__more" onClick={() => show(f.panel)}>
                View more
              </button>
            </div>
          </div>

          <div className="deck__rule" aria-hidden />

          <div className="deck__legal label">
            <button type="button" className="link" onClick={() => show("legals")}>
              Legals
            </button>
            <span className="faint">
              <Clock />
            </span>
          </div>

          <Player />
        </div>
      </div>

      {/* The folio: every section, one at a time. */}
      <aside className="folio" ref={folio} aria-label="Folio" aria-hidden={open === null} inert={open === null}>
        <div className="folio__top label">
          <span>
            Folio <span className="faint">· {String((open ?? 0) + 1).padStart(2, "0")} / {String(panels.length).padStart(2, "0")}</span>
          </span>
          <button type="button" className="btn" onClick={() => show(null)}>
            Close <span className="faint">esc</span>
          </button>
        </div>
        <nav className="folio__tabs label" aria-label="Sections">
          {panels.map((x, i) => (
            <button key={x.id} type="button" aria-current={i === open ? "true" : undefined} onClick={() => show(x.id)}>
              <span className="faint">{String(i + 1).padStart(2, "0")}</span> {x.title}
            </button>
          ))}
        </nav>
        {p && (
          <div className="folio__body" key={p.id}>
            <h2 className="folio__title label" tabIndex={-1}>
              <span className="dyn">{String((open ?? 0) + 1).padStart(2, "0")}</span> {p.title}
            </h2>
            {p.node}
          </div>
        )}
        <div className="folio__foot label">
          {open !== null && open > 0 ? (
            <button type="button" onClick={() => show(panels[open - 1].id)}>
              ← {panels[open - 1].title}
            </button>
          ) : (
            <span />
          )}
          {open !== null && open < panels.length - 1 && (
            <button type="button" onClick={() => show(panels[open + 1].id)}>
              {panels[open + 1].title} →
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Readout: live network figures, polled from /api/pulse. The slot keeps counting between polls  */
/* (Solana makes a slot roughly every 400ms) so the panel never sits still.                       */

function Readout() {
  const mode = useMode();
  const [pulse, setPulse] = useState<{ slot: number; tps: number | null; at: number } | null>(null);
  const [now, setNow] = useState(0);
  const [token, setToken] = useState("…");

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/pulse")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => alive && d && setPulse({ slot: d.slot, tps: d.tps, at: Date.now() }))
        .catch(() => {});
    load();
    fetch("/api/token")
      .then((r) => r.json())
      .then((d) => alive && setToken(d.status === "live" ? "Live" : d.status === "curve" ? "On the curve" : d.status === "prelaunch" ? "Pre-launch" : "Quiet"))
      .catch(() => alive && setToken("Quiet"));
    const poll = setInterval(load, 15_000);
    const tick = setInterval(() => setNow(Date.now()), 400);
    return () => {
      alive = false;
      clearInterval(poll);
      clearInterval(tick);
    };
  }, []);

  const slot = pulse ? pulse.slot + Math.max(0, Math.floor((now - pulse.at) / 400)) : null;
  return (
    <dl className="readout label">
      <div>
        <dt className="faint">Network</dt>
        <dd>
          <span className="lamp" data-on={Boolean(pulse)} /> Solana
        </dd>
      </div>
      <div>
        <dt className="faint">Slot</dt>
        <dd className="readout__num">{slot ? slot.toLocaleString("en-US") : "———"}</dd>
      </div>
      <div>
        <dt className="faint">TPS</dt>
        <dd className="readout__num">{pulse?.tps ? pulse.tps.toLocaleString("en-US") : "———"}</dd>
      </div>
      <div>
        <dt className="faint">$SOTTO</dt>
        <dd>{token}</dd>
      </div>
      <div>
        <dt className="faint">Voice</dt>
        <dd>
          <span className="dyn">{DYNAMICS[mode].mark}</span> {DYNAMICS[mode].label}
        </dd>
      </div>
    </dl>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Card art: small engraved plates, one per feature, drawn in SVG with the theme's ink.           */

function FeatureArt({ kind }: { kind: Art }) {
  const common = { viewBox: "0 0 100 100", className: "art", "aria-hidden": true } as const;
  switch (kind) {
    case "voices":
      return (
        <svg {...common}>
          <rect x="0" y="0" width="50" height="100" className="art__fill" />
          <text x="25" y="62" className="art__mark art__mark--inv">ƒ</text>
          <text x="75" y="60" className="art__mark">pp</text>
        </svg>
      );
    case "listen":
      return (
        <svg {...common}>
          {Array.from({ length: 23 }, (_, i) => {
            const h = 8 + Math.abs(Math.sin(i * 1.7) * 34) + (i % 5) * 3;
            return <rect key={i} x={6 + i * 3.9} y={50 - h / 2} width="1.6" height={h} className="art__fill" />;
          })}
          <line x1="0" y1="50" x2="100" y2="50" className="art__line" />
        </svg>
      );
    case "key":
      return (
        <svg {...common}>
          {[22, 36, 50, 64, 78].map((y, i) => (
            <rect key={y} x="14" y={y - 4} width={i % 2 ? 72 : 52} height="7" className={i === 2 ? "art__signal" : "art__fill"} />
          ))}
        </svg>
      );
    case "token":
      return (
        <svg {...common}>
          <circle cx="50" cy="50" r="40" className="art__line" />
          <circle cx="50" cy="50" r="33" className="art__line art__line--dot" />
          <text x="50" y="62" className="art__mark">$</text>
        </svg>
      );
    case "score":
      return (
        <svg {...common}>
          {[0, 1, 2, 3].map((q) => {
            const a0 = ((q * 90 + 4 - 90) * Math.PI) / 180;
            const a1 = ((q * 90 + 86 - 90) * Math.PI) / 180;
            const r = 38;
            return (
              <path
                key={q}
                d={`M ${50 + r * Math.cos(a0)} ${50 + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)}`}
                className={q === 0 ? "art__arc art__arc--live" : "art__arc"}
              />
            );
          })}
          <text x="50" y="58" className="art__num">I</text>
        </svg>
      );
  }
}
