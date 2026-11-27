import Link from "next/link";
import { LINKS, MINT, TICKER } from "@/lib/brand";
import { Coin } from "@/components/coin";
import { Binary, Scramble } from "@/components/scramble";
import { TransferSheet } from "@/components/transfer-sheet";
import { ExposureCheck } from "@/components/exposure-check";
import { TokenStats } from "@/components/token-stats";
import { CopyButton } from "@/components/copy-button";
import { SiteFooter } from "@/components/site-footer";
import { VoiceLamp } from "@/components/voice-lamp";

/*
 * Home page, read top to bottom like a score:
 *   Hero         giant swash wordmark with the 3D coin over it
 *   Marquee      the two voices, scrolling
 *   I.   Manifesto
 *   II.  Two voices      Aloud vs Hushed, a live sample transfer, comparison table
 *   III. Movements       what the wallet does, with honest status labels
 *   IV.  Listen          working exposure check on any Solana address
 *   V.   View keys       what they are, link to the working tool
 *   VI.  The score       roadmap
 *   VII. Token           $SOTTO
 *   VIII. FAQ
 *   Finale + footer
 */

const MOVEMENTS = [
  { n: "I", title: "Two voices", desc: "Every account holds a public balance and a hushed one. Pick the voice per transfer, not per wallet.", status: "Planned · Ph. III" },
  { n: "II", title: "Solana tempo", desc: "Both voices settle on Solana: sub-second confirmation, fees of a fraction of a cent.", status: "Aloud · Ph. II" },
  { n: "III", title: "View keys", desc: "Hand an accountant or auditor a read-only key to chosen payments. Nobody else hears a thing.", status: "Demo live" },
  { n: "IV", title: "Self-custody", desc: "Keys are made and kept on your device. No account, no email, no recovery phrase leaves your hands.", status: "Principle" },
  { n: "V", title: "Know before you send", desc: "Before you confirm, Sotto shows exactly who will be able to see each detail of the transfer.", status: "Ph. II" },
  { n: "VI", title: "Ensemble SDK", desc: "Merchant tools, a developer SDK and mobile apps, so other apps can speak quietly too.", status: "Ph. IV" },
];

const PHASES = [
  { name: "Overture", state: "live", tag: "Live", items: ["Site, docs and brand", "Exposure check", "View-key demo", `${TICKER} on pump.fun`] },
  { name: "Aloud", state: "next", tag: "Next", items: ["Wallet beta, public transfers", "Who-sees-what preview", "Verifiable receipts"] },
  { name: "Hushed", state: "planned", tag: "Planned", items: ["Shielded transfers", "View keys in the wallet", "Independent security review"] },
  { name: "Ensemble", state: "planned", tag: "Planned", items: ["Developer SDK", "Merchant tools", "iOS and Android"] },
];

const FAQ = [
  {
    q: "What is Sotto?",
    a: [
      "A self-custody wallet for Solana that speaks in two voices. Aloud sends are ordinary public transfers. Hushed sends keep the amount and the people involved off the public record, while still settling on Solana.",
    ],
  },
  {
    q: "Can I use the wallet today?",
    a: [
      "Not yet. Today you can use the exposure check and make real, working view keys. The wallet beta (Aloud only) is the next phase; Hushed follows after an independent security review. The score above is kept honest.",
    ],
  },
  {
    q: "How does Hushed hide a payment?",
    a: [
      "Hushed transfers are planned to use Solana's confidential-transfer machinery: balances and amounts are encrypted on-chain and proven valid with zero-knowledge proofs, so validators can check the maths without reading the numbers. Exact design and audits will be published in the docs before launch.",
    ],
  },
  {
    q: "What is a view key?",
    a: [
      "A link that reveals chosen details of a payment to one person, such as an accountant. You pick the details; the rest are never included. It is encrypted in your browser and the key travels after the # in the link, which browsers never send to a server.",
    ],
  },
  {
    q: "Does this site connect to my wallet?",
    a: ["No. Nothing on this site asks you to connect a wallet or sign anything, and we will never ask for your recovery phrase. Anyone who does is not us."],
  },
  {
    q: `Where do I get ${TICKER}?`,
    a: [`${TICKER} launches on pump.fun. The only real contract address is the one shown in the token section of this site and in the docs. ${TICKER} is a memecoin: no promise of value, profit or utility.`],
  },
];

export default function Home() {
  return (
    <>
      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section className="hero" aria-labelledby="hero-title">
          <h1 id="hero-title" className="hero__word" aria-label="Sotto">
            {"Sotto".split("").map((ch, i) => (
              <span key={i} style={{ animationDelay: `${0.08 * i}s` }} aria-hidden>
                {ch}
              </span>
            ))}
          </h1>
          <Coin />

          <div className="hero__aside hero__aside--tl label">
            <Binary rows={4} cols={22} />
          </div>
          <div className="hero__aside hero__aside--tr label soft">
            N°001 — Solana
            <br />
            Self-custody wallet
            <br />
            <span className="faint">Drag the coin ↺</span>
          </div>

          <div className="hero__aside hero__aside--bl">
            <p className="label" style={{ margin: 0 }}>
              One wallet, two voices. Pay <span className="dyn" style={{ fontSize: 15, textTransform: "none" }}>ƒ</span> aloud when
              it should be public, <span className="dyn" style={{ fontSize: 15, textTransform: "none" }}>pp</span> hushed when it
              is nobody else&rsquo;s business.
            </p>
            <div className="hero__ctas">
              <a className="btn btn--solid" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
                Buy {TICKER} <span className="arrow">↗</span>
              </a>
              <Link className="btn" href="/docs">
                Read the docs
              </Link>
            </div>
          </div>

          <div className="hero__aside hero__aside--br label">
            <span className="cue">
              Scroll to listen <span className="cue__line" />
            </span>
          </div>
        </section>

        {/* --------------------------------------------------------- Marquee */}
        <div className="marquee" aria-hidden>
          <div className="marquee__track">
            {[0, 1].map((k) => (
              <span key={k}>
                Pay <em>aloud</em>
                <i className="dot" />
                Pay <em>hushed</em>
                <i className="dot" />
                Sotto <em>voce</em>
                <i className="dot" />
                Pay <em>aloud</em>
                <i className="dot" />
                Pay <em>hushed</em>
                <i className="dot" />
                Sotto <em>voce</em>
                <i className="dot" />
              </span>
            ))}
          </div>
        </div>

        {/* ------------------------------------------------------- Manifesto */}
        <section className="section manifesto" aria-label="Manifesto">
          <div className="eyebrow label">
            <span>I. — Manifesto</span>
            <span className="faint">sotto voce, adv. — in a lowered voice</span>
          </div>
          <p className="speak manifesto__text reveal">
            Every wallet you have used speaks in one voice<span className="inline-mark" />
            <em>loud.</em> Every amount, every counterparty, every habit, written to a public ledger for <em>good.</em> Sotto
            gives you a second voice.
          </p>
          <div className="manifesto__notes label soft">
            <Scramble text={"01 — YOUR SALARY IS ON A BLOCK EXPLORER.\nYOUR RENT IS TOO."} className="reveal" />
            <Scramble text={"02 — PRIVACY IS NOT SECRECY.\nIT IS CHOOSING WHO LISTENS."} className="reveal" />
            <Scramble text={"03 — DISCLOSE ON YOUR TERMS,\nWITH A KEY, NOT A LEAK."} className="reveal" />
          </div>
        </section>

        {/* ------------------------------------------------------ Two voices */}
        <section className="section" id="voices" aria-labelledby="voices-title">
          <div className="eyebrow label">
            <span>II. — Two voices</span>
            <span className="faint">Switch voice in the header and watch the page</span>
          </div>
          <h2 id="voices-title" className="display reveal" style={{ marginBottom: "clamp(48px, 7vw, 96px)" }}>
            One wallet. <em>Two</em> voices.
          </h2>

          <div className="voices">
            <div className="voice">
              <span className="voice__mark dyn">ƒ</span>
              <h3 className="voice__name">Aloud</h3>
              <span className="voice__active label"><VoiceLamp voice="aloud" /></span>
              <p className="soft" style={{ margin: 0, maxWidth: "46ch" }}>
                Forte. An ordinary Solana transfer that anyone can verify. For paying a shop, a public payout, or anything
                you want on the record. Verifiable receipts included.
              </p>
            </div>
            <div className="voice">
              <span className="voice__mark dyn">pp</span>
              <h3 className="voice__name">Hushed</h3>
              <span className="voice__active label"><VoiceLamp voice="hushed" /></span>
              <p className="soft" style={{ margin: 0, maxWidth: "46ch" }}>
                Pianissimo. The amount and the people involved stay off the public record, yet it still settles on Solana.
                For salaries, rent, savings, and anything that is nobody else&rsquo;s business.
              </p>
            </div>
          </div>

          <div style={{ marginTop: "clamp(48px, 6vw, 80px)", maxWidth: 760 }} className="reveal">
            <p className="label faint" style={{ margin: "0 0 12px" }}>
              The same transfer, in the voice you chose. Hover a blacked-out line to peek, as the owner could.
            </p>
            <TransferSheet />
          </div>

          <table className="compare label reveal">
            <thead>
              <tr>
                <th scope="col">Who can see</th>
                <th scope="col">
                  <span className="dyn" style={{ fontSize: 16, textTransform: "none" }}>ƒ</span> Aloud
                </th>
                <th scope="col">
                  <span className="dyn" style={{ fontSize: 16, textTransform: "none" }}>pp</span> Hushed
                </th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Amount</th><td>Everyone</td><td>You + recipient</td></tr>
              <tr><th scope="row">Counterparties</th><td>Everyone</td><td>You + recipient</td></tr>
              <tr><th scope="row">Proof of payment</th><td>Public receipt</td><td>View key, on your terms</td></tr>
              <tr><th scope="row">Settlement</th><td>Solana</td><td>Solana</td></tr>
              <tr><th scope="row">Custody</th><td>Yours</td><td>Yours</td></tr>
            </tbody>
          </table>
        </section>

        {/* ------------------------------------------------------- Movements */}
        <section className="section" aria-labelledby="movements-title">
          <div className="eyebrow label">
            <span>III. — Movements</span>
            <span className="faint">What the wallet does</span>
          </div>
          <h2 id="movements-title" className="sr-only">Movements</h2>
          <ol className="movements">
            {MOVEMENTS.map((m) => (
              <li className="movement reveal" key={m.n}>
                <span className="movement__num">{m.n}.</span>
                <h3 className="movement__title">{m.title}</h3>
                <p className="movement__desc soft" style={{ margin: 0 }}>{m.desc}</p>
                <span className="movement__status label faint">{m.status}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------------------------------------------------------- Listen */}
        <section className="section" id="listen" aria-labelledby="listen-title">
          <div className="eyebrow label">
            <span id="listen-title">IV. — Listen to a wallet</span>
            <span className="faint">Working tool · public data only</span>
          </div>
          <ExposureCheck />
        </section>

        {/* -------------------------------------------------------- View keys */}
        <section className="section section--tight" aria-labelledby="keys-title">
          <div className="eyebrow label">
            <span>V. — View keys</span>
            <span className="faint">Working tool · runs in your browser</span>
          </div>
          <div className="token">
            <h2 id="keys-title" className="display reveal">
              Disclose with a <em>key,</em> not a leak.
            </h2>
            <div style={{ display: "grid", gap: 18 }} className="reveal">
              <p className="soft" style={{ margin: 0, maxWidth: "52ch" }}>
                Your accountant needs the amount and the date. Not your address, not the other party, not your memo. A view
                key is a link that reveals exactly the details you tick and nothing else. It is sealed with AES-256 in your
                browser; the key rides after the # and never touches a server.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Link className="btn btn--solid" href="/keys">
                  Seal a view key
                </Link>
                <Link className="btn" href="/docs#view-keys">
                  How it works
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- Score */}
        <section className="section" id="score" aria-labelledby="score-title">
          <div className="eyebrow label">
            <span>VI. — The score</span>
            <span className="faint">Roadmap · labelled honestly</span>
          </div>
          <h2 id="score-title" className="display reveal" style={{ marginBottom: "clamp(48px, 7vw, 96px)" }}>
            Played in <em>four</em> parts.
          </h2>
          <div className="score">
            <div className="score__staff" aria-hidden>
              <i /><i /><i /><i /><i />
            </div>
            {PHASES.map((phase, i) => (
              <div className="phase reveal" data-state={phase.state} key={phase.name}>
                <div className="phase__note" aria-hidden>
                  <b style={{ marginTop: `${(3 - i) * 12 - 18}px` }} />
                </div>
                <h3 className="phase__name">
                  <span className="dyn" style={{ fontSize: "0.6em", textTransform: "none" }}>{["I", "II", "III", "IV"][i]}.</span> {phase.name}
                </h3>
                <span className="tag label">
                  <span className="lamp" data-on={phase.state === "live"} /> {phase.tag}
                </span>
                <ul className="label soft">
                  {phase.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ----------------------------------------------------------- Token */}
        <section className="section" id="token" aria-labelledby="token-title">
          <div className="eyebrow label">
            <span>VII. — Token</span>
            <span className="faint">Solana · pump.fun</span>
          </div>
          <div className="token">
            <div>
              <h2 id="token-title" className="token__ticker reveal">{TICKER}</h2>
              <p className="soft" style={{ maxWidth: "50ch", marginTop: 28 }}>
                The community coin of the quiet wallet. Fair-launched on pump.fun: no presale, no team allocation, the same
                bonding curve for everyone. Planned perks for holders: early wallet beta access and a voice in what ships next.
              </p>
            </div>
            <div style={{ display: "grid", gap: 22 }}>
              <div>
                <span className="label faint">Contract address</span>
                <div className="ca" style={{ marginTop: 8 }}>
                  <code>{MINT || "Announced at launch. Trust no other address."}</code>
                  {MINT ? <CopyButton value={MINT} /> : <span className="btn" aria-hidden style={{ cursor: "default" }}>Soon</span>}
                </div>
              </div>
              <TokenStats />
              <ol className="steps label">
                <li>Get a Solana wallet and some SOL.</li>
                <li>Open {TICKER} on pump.fun from the button below. Check the contract matches this page.</li>
                <li>Swap SOL for {TICKER}. Hold it hushed, if you like.</li>
              </ol>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <a className="btn btn--solid" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
                  Buy on pump.fun <span className="arrow">↗</span>
                </a>
                {LINKS.dexscreener && (
                  <a className="btn" href={LINKS.dexscreener} target="_blank" rel="noreferrer">
                    Chart <span className="arrow">↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------- FAQ */}
        <section className="section" aria-labelledby="faq-title">
          <div className="eyebrow label">
            <span>VIII. — Questions</span>
            <span className="faint">More in the docs</span>
          </div>
          <h2 id="faq-title" className="display reveal" style={{ marginBottom: "clamp(40px, 6vw, 80px)" }}>
            Asked <em>quietly.</em>
          </h2>
          <div className="faq">
            {FAQ.map((item, i) => (
              <details key={item.q}>
                <summary>
                  <span className="label faint">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{item.q}</h3>
                  <span className="faq__sign" aria-hidden />
                </summary>
                <div className="faq__body soft">
                  {item.a.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------- Finale */}
        <section className="finale" aria-label="Closing">
          <span className="label soft">Thank you &amp;</span>
          <p className="finale__word">
            Until <em>later.</em>
          </p>
          <div className="finale__flank" style={{ left: "var(--gutter)" }} aria-hidden>
            <Binary rows={3} cols={16} />
          </div>
          <div className="finale__flank" style={{ right: "var(--gutter)" }} aria-hidden>
            <Binary rows={3} cols={16} />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginTop: 40 }}>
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
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
