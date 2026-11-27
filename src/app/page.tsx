import Link from "next/link";
import { LINKS, MINT, TICKER } from "@/lib/brand";
import { CoinVault, type Chamber } from "@/components/coin-vault";
import { FaqChamber, ListenCompact, MovementsDial, ScoreRing, VoicesSplit } from "@/components/chambers";
import { Binary } from "@/components/scramble";
import { TransferSheet } from "@/components/transfer-sheet";
import { TokenStats } from "@/components/token-stats";
import { CopyButton } from "@/components/copy-button";
import { SiteFooter } from "@/components/site-footer";

/*
 * Home page. The whole page is the coin (see components/coin-vault.tsx):
 *   Intro       the closed coin, the logo struck on its face, the wordmark beneath
 *   Open        scroll turns the coin to face you; its face filters away
 *   Chambers    I–X below, one per screen, inside the coin; the rim is the navigation
 */

const MOVEMENTS = [
  { n: "I", title: "Two voices", desc: "A public balance and a hushed one in every account. Pick the voice per transfer.", status: "Ph. III" },
  { n: "II", title: "Solana tempo", desc: "Sub-second settlement, fees of a fraction of a cent, in either voice.", status: "Ph. II" },
  { n: "III", title: "View keys", desc: "A read-only key to chosen payments for an accountant or auditor. Nobody else hears.", status: "Demo live" },
  { n: "IV", title: "Self-custody", desc: "Keys made and kept on your device. No account, no email, no phrase leaves your hands.", status: "Principle" },
  { n: "V", title: "Know before you send", desc: "Before you confirm, see exactly who can read each detail of the transfer.", status: "Ph. II" },
  { n: "VI", title: "Ensemble SDK", desc: "Merchant tools, a developer SDK and mobile apps, so other apps can speak quietly too.", status: "Ph. IV" },
];

const PHASES = [
  { name: "Overture", tag: "Live", live: true, items: ["Site, docs and brand", "Exposure check", "View-key demo", `${TICKER} on pump.fun`] },
  { name: "Aloud", tag: "Next", live: false, items: ["Wallet beta, public transfers", "Who-sees-what preview", "Verifiable receipts"] },
  { name: "Hushed", tag: "Planned", live: false, items: ["Shielded transfers", "View keys in the wallet", "Independent security review"] },
  { name: "Ensemble", tag: "Planned", live: false, items: ["Developer SDK", "Merchant tools", "iOS and Android"] },
];

const FAQ = [
  { q: "What is Sotto?", a: "A self-custody Solana wallet with two voices. Aloud sends are ordinary public transfers. Hushed sends keep the amount and the people involved off the public record, while still settling on Solana." },
  { q: "Can I use the wallet today?", a: "Not yet. Today the exposure check and view keys work for real. The wallet beta (Aloud only) is next; Hushed follows an independent security review." },
  { q: "How does Hushed hide a payment?", a: "It is designed on Solana's confidential transfers: amounts are encrypted on-chain and proven valid with zero-knowledge proofs, so validators check the maths without reading the numbers." },
  { q: "What is a view key?", a: "A link that reveals chosen details of a payment to one person. It is sealed in your browser, and the key rides after the # so it never reaches a server." },
  { q: "Does this site connect my wallet?", a: "No. Nothing here asks you to connect or sign anything, and we will never ask for your recovery phrase. Anyone who does is not us." },
  { q: `Where do I get ${TICKER}?`, a: `On pump.fun. The only real contract address is the one inside this coin and in the docs. ${TICKER} is a memecoin with no promise of value.` },
];

function Kicker({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <span className="c-kicker label">
      <span className="dyn">{n}.</span> {children}
    </span>
  );
}

const CHAMBERS: Chamber[] = [
  {
    id: "manifesto",
    title: "Manifesto",
    node: (
      <div className="c-stack">
        <Kicker n="I">Manifesto</Kicker>
        <p className="c-speak">
          Every wallet speaks in one voice — <em>loud.</em> Every amount, every counterparty, on a public ledger for{" "}
          <em>good.</em> Sotto gives you a second.
        </p>
        <span className="label faint">sotto voce, adv. — in a lowered voice</span>
      </div>
    ),
  },
  { id: "voices", title: "Two voices", bare: true, node: <VoicesSplit /> },
  {
    id: "transfer",
    title: "One transfer",
    node: (
      <div className="c-stack c-stack--wide">
        <Kicker n="III">The same transfer</Kicker>
        <TransferSheet />
        <span className="label faint c-hint">Switch voice up top. In Hushed, hover a bar to peek.</span>
      </div>
    ),
  },
  { id: "movements", title: "Movements", node: <MovementsDial items={MOVEMENTS} /> },
  {
    id: "listen",
    title: "Listen",
    node: (
      <div className="c-stack c-stack--wide">
        <Kicker n="V">Listen to a wallet</Kicker>
        <h2 className="c-title">
          Hear what <em>everyone</em> hears.
        </h2>
        <ListenCompact />
      </div>
    ),
  },
  {
    id: "view-keys",
    title: "View keys",
    node: (
      <div className="c-stack">
        <Kicker n="VI">View keys</Kicker>
        <h2 className="c-title">
          Disclose with a <em>key,</em> not a leak.
        </h2>
        <p className="c-text">
          Your accountant needs the amount and the date, not your address or your memo. A view key reveals exactly what you
          tick. Sealed in your browser; nothing reaches a server.
        </p>
        <div className="c-actions">
          <Link className="btn btn--solid" href="/keys">
            Seal a view key
          </Link>
          <Link className="btn" href="/docs#view-keys">
            How it works
          </Link>
        </div>
      </div>
    ),
  },
  { id: "score", title: "The score", node: <ScoreRing phases={PHASES} /> },
  {
    id: "token",
    title: TICKER,
    node: (
      <div className="c-stack">
        <Kicker n="VIII">Token · Solana · pump.fun</Kicker>
        <h2 className="c-ticker">{TICKER}</h2>
        <div className="ca ca--c">
          <code>{MINT || "Contract announced at launch. Trust no other."}</code>
          {MINT ? <CopyButton value={MINT} /> : <span className="btn" aria-hidden style={{ cursor: "default" }}>Soon</span>}
        </div>
        <TokenStats inline />
        <div className="c-actions">
          <a className="btn btn--solid" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
            Buy on pump.fun <span className="arrow">↗</span>
          </a>
          {LINKS.dexscreener && (
            <a className="btn" href={LINKS.dexscreener} target="_blank" rel="noreferrer">
              Chart <span className="arrow">↗</span>
            </a>
          )}
        </div>
        <span className="label faint">Fair launch · no presale · memecoin, no promise of value</span>
      </div>
    ),
  },
  {
    id: "questions",
    title: "Questions",
    node: (
      <div className="c-stack c-stack--wide">
        <Kicker n="IX">Asked quietly</Kicker>
        <FaqChamber items={FAQ} />
      </div>
    ),
  },
  {
    id: "later",
    title: "Until later",
    node: (
      <div className="c-stack">
        <span className="label soft">Thank you &amp;</span>
        <p className="c-finale">
          Until <em>later.</em>
        </p>
        <div className="c-actions">
          <a className="btn btn--solid" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
            Buy {TICKER} <span className="arrow">↗</span>
          </a>
          <Link className="btn" href="/docs">
            Docs
          </Link>
          <a className="btn" href={LINKS.github} target="_blank" rel="noreferrer">
            GitHub <span className="arrow">↗</span>
          </a>
        </div>
      </div>
    ),
  },
];

const INTRO = (
  <>
    <div className="intro__corner intro__corner--tl label">
      <Binary rows={4} cols={22} />
    </div>
    <div className="intro__corner intro__corner--tr label soft">
      N°001 — Solana
      <br />
      Self-custody wallet
      <br />
      <span className="faint">Drag the coin ↺</span>
    </div>

    <h1 className="intro__word" aria-label="Sotto">
      {"Sotto".split("").map((ch, i) => (
        <span key={i} style={{ animationDelay: `${0.08 * i}s` }} aria-hidden>
          {ch}
        </span>
      ))}
    </h1>

    <div className="intro__bar">
      <div className="intro__pitch">
        <p className="label" style={{ margin: 0 }}>
          One wallet, two voices. Pay <span className="dyn">ƒ</span> aloud when it should be public,{" "}
          <span className="dyn">pp</span> hushed when it is nobody else&rsquo;s business.
        </p>
        <div className="c-actions" style={{ justifyContent: "flex-start" }}>
          <a className="btn btn--solid" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
            Buy {TICKER} <span className="arrow">↗</span>
          </a>
          <Link className="btn" href="/docs">
            Read the docs
          </Link>
        </div>
      </div>
      <span className="cue label">
        Scroll to open the coin <span className="cue__line" />
      </span>
    </div>
  </>
);

export default function Home() {
  return (
    <>
      <main>
        <CoinVault intro={INTRO} chambers={CHAMBERS} />
      </main>
      <SiteFooter />
    </>
  );
}
