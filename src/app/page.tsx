import Link from "next/link";
import { LINKS, MINT, NAME, TICKER } from "@/lib/brand";
import { Console, type Feature, type Panel } from "@/components/console";
import { FaqChamber, ListenCompact, MovementsDial, ScoreRing, VoicesSplit } from "@/components/chambers";
import { TransferSheet } from "@/components/transfer-sheet";
import { TokenStats } from "@/components/token-stats";
import { CopyButton } from "@/components/copy-button";

/*
 * Home page: one screen, a console over the coin (see components/console.tsx).
 *   Deck      the pitch, a carousel of feature cards, the legals and clock
 *   Folio     every section below, one at a time, in a side panel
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

const PANELS: Panel[] = [
  {
    id: "manifesto",
    title: "Manifesto",
    node: (
      <div className="c-stack">
        <p className="c-speak">
          Every wallet speaks in one voice — <em>loud.</em> Every amount, every counterparty, on a public ledger for{" "}
          <em>good.</em> Sotto gives you a second.
        </p>
        <span className="label faint">sotto voce, adv. — in a lowered voice</span>
      </div>
    ),
  },
  {
    id: "voices",
    title: "Two voices",
    node: (
      <div className="c-stack">
        <p className="c-text">Pick the voice per transfer. Tap a side to switch the whole site to it.</p>
        <div className="plate plate--split">
          <VoicesSplit />
        </div>
      </div>
    ),
  },
  {
    id: "transfer",
    title: "One transfer",
    node: (
      <div className="c-stack">
        <p className="c-text">The same payment, as each voice treats it. Switch voice up top; in Hushed, hover a bar to peek.</p>
        <TransferSheet />
      </div>
    ),
  },
  {
    id: "movements",
    title: "Movements",
    node: (
      <div className="c-stack">
        <p className="c-text">Six movements make up the wallet. Pick a numeral.</p>
        <div className="plate">
          <MovementsDial items={MOVEMENTS} />
        </div>
      </div>
    ),
  },
  {
    id: "listen",
    title: "Listen",
    node: (
      <div className="c-stack">
        <h3 className="c-title">
          Hear what <em>everyone</em> hears.
        </h3>
        <p className="c-text">Paste any Solana address to see what an ordinary wallet tells the world about its owner.</p>
        <ListenCompact />
      </div>
    ),
  },
  {
    id: "view-keys",
    title: "View keys",
    node: (
      <div className="c-stack">
        <h3 className="c-title">
          Disclose with a <em>key,</em> not a leak.
        </h3>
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
  {
    id: "score",
    title: "The score",
    node: (
      <div className="c-stack">
        <p className="c-text">The roadmap, in four phases. The solid arc is where we are.</p>
        <div className="plate">
          <ScoreRing phases={PHASES} />
        </div>
      </div>
    ),
  },
  {
    id: "token",
    title: TICKER,
    node: (
      <div className="c-stack">
        <span className="label soft">Token · Solana · pump.fun</span>
        <h3 className="c-ticker">{TICKER}</h3>
        <div className="ca">
          <code>{MINT || "Contract announced at launch. Trust no other."}</code>
          {MINT ? <CopyButton value={MINT} /> : <span className="btn" aria-hidden style={{ cursor: "default" }}>Soon</span>}
        </div>
        <TokenStats />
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
    node: <FaqChamber items={FAQ} />,
  },
  {
    id: "legals",
    title: "Legals",
    node: (
      <div className="c-stack">
        <p className="c-text">
          {NAME} is in development. Hushed mode and view keys in the wallet are planned features, not live. {TICKER} is a
          memecoin with no promise of value, profit or utility; it is not equity or a security. Nothing here is financial
          advice.
        </p>
        <p className="c-text">
          Nothing on this site asks you to connect a wallet or sign anything, and we will never ask for your recovery phrase.
          Anyone who does is not us.
        </p>
        <div className="c-actions">
          <Link className="btn" href="/docs">
            Docs
          </Link>
          <a className="btn" href={LINKS.github} target="_blank" rel="noreferrer">
            GitHub <span className="arrow">↗</span>
          </a>
        </div>
        <span className="label faint">© {new Date().getFullYear()} {NAME}</span>
      </div>
    ),
  },
];

const FEATURES: Feature[] = [
  {
    panel: "voices",
    tag: "Two voices",
    art: "voices",
    title: (
      <>
        <span className="dyn">ƒ</span> Aloud or <span className="dyn">pp</span> Hushed, per transfer
      </>
    ),
  },
  { panel: "listen", tag: "Live tool", art: "listen", title: "Listen to any wallet" },
  { panel: "view-keys", tag: "Demo live", art: "key", title: "Seal a view key" },
  { panel: "token", tag: "Token", art: "token", title: `${TICKER} on pump.fun` },
  { panel: "score", tag: "The score", art: "score", title: "Phase I, Overture, is live" },
];

const PITCH = (
  <>
    <span className="label soft">N°001 · Self-custody wallet · Solana</span>
    {/* Each word rises in; "sotto voce" then keeps lowering its voice (see .deck__line in CSS). */}
    <h1 className="deck__line" aria-label="Pay sotto voce.">
      <span aria-hidden>Pay</span> <em aria-hidden>sotto</em> <em aria-hidden>voce.</em>
    </h1>
    {/* A dictionary-style gloss, so "voce" reads as Italian, not a typo. */}
    <p className="gloss label">
      <dfn>sotto voce</dfn> <span className="faint">(Italian) · SOT-toh VOH-chay</span> &mdash; in a low voice; under the breath.
    </p>
    <p className="label deck__sub">
      One wallet, two voices. Pay <span className="dyn">ƒ</span> aloud when it should be public,{" "}
      <span className="dyn">pp</span> hushed when it is <span className="whisper">nobody else&rsquo;s business.</span>
    </p>
    <div className="c-actions">
      <a className="btn btn--solid" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
        Buy {TICKER} <span className="arrow">↗</span>
      </a>
      <a className="btn" href="#manifesto">
        Open the folio
      </a>
    </div>
  </>
);

export default function Home() {
  return (
    <main>
      <Console pitch={PITCH} features={FEATURES} panels={PANELS} />
    </main>
  );
}
