import type { Metadata } from "next";
import Link from "next/link";
import { LINKS, MINT, NAME, TICKER } from "@/lib/brand";
import { DocsIndex } from "@/components/docs-index";
import { SiteFooter } from "@/components/site-footer";
import { CopyButton } from "@/components/copy-button";

export const metadata: Metadata = {
  title: "Docs",
  description: `How ${NAME} works: the two voices, view keys, the exposure check, security, the API, the token and the roadmap.`,
};

/*
 * The docs are one long page with a sticky index, set in the same type as the site: Boska for
 * reading, Fragment Mono for labels and code. Section ids are stable; link to them from anywhere
 * (e.g. /docs#view-keys).
 */

const SECTIONS = [
  { id: "overview", title: "Overview" },
  { id: "voices", title: "The two voices" },
  { id: "today", title: "What works today" },
  { id: "view-keys", title: "View keys" },
  { id: "listen", title: "Exposure check" },
  { id: "security", title: "Security" },
  { id: "api", title: "API reference" },
  { id: "build", title: "Run it yourself" },
  { id: "token", title: `${TICKER}` },
  { id: "roadmap", title: "Roadmap" },
  { id: "glossary", title: "Glossary" },
];

function Code({ title, lang = "", children }: { title: string; lang?: string; children: string }) {
  return (
    <div className="code">
      <div className="code__head label">
        <span>{title}</span>
        <span style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span className="faint">{lang}</span>
          <CopyButton value={children.trim()} label="Copy" className="link label" />
        </span>
      </div>
      <pre>
        <code>{children.trim()}</code>
      </pre>
    </div>
  );
}

function Note({ mark = "NB.", children }: { mark?: string; children: React.ReactNode }) {
  return (
    <div className="callout">
      <span className="label">{mark}</span>
      <p>{children}</p>
    </div>
  );
}

function Head({ n, id, children }: { n: number; id: string; children: React.ReactNode }) {
  return (
    <>
      <span className="label faint">
        {String(n).padStart(2, "0")} / {String(SECTIONS.length).padStart(2, "0")} — {SECTIONS.find((s) => s.id === id)?.title}
      </span>
      <h2>{children}</h2>
    </>
  );
}

export default function DocsPage() {
  return (
    <>
      <header className="docs-hero">
        <span className="label faint">Documentation · v0.1 · updated November 2026</span>
        <h1 className="display">
          The <em>full</em> score.
        </h1>
        <p className="prose-serif soft" style={{ maxWidth: "52ch", margin: 0, fontSize: 21, fontFamily: "var(--serif)" }}>
          Everything {NAME} is, does and plans to do, written plainly. If something here is planned rather than live, it says so.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a className="btn btn--solid" href={LINKS.github} target="_blank" rel="noreferrer">
            Source on GitHub <span className="arrow">↗</span>
          </a>
          <Link className="btn" href="/keys">
            Try view keys
          </Link>
          <Link className="btn" href="/#listen">
            Try the exposure check
          </Link>
        </div>
      </header>

      <div className="docs">
        <DocsIndex sections={SECTIONS} />

        <main className="docs__body">
          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="overview">
            <Head n={1} id="overview">
              A wallet with <em>two voices.</em>
            </Head>
            <p>
              {NAME} is a self-custody wallet for Solana. Most wallets speak in one voice: every transfer, amount and
              counterparty is written to a public ledger that anyone can read, forever. {NAME} adds a second one.
            </p>
            <p>
              You choose the voice per transfer. <strong>Aloud</strong> is an ordinary public transfer.{" "}
              <strong>Hushed</strong> keeps the amount and the people involved off the public record while still settling on
              Solana. When someone legitimately needs to see a hushed payment, such as an accountant, you hand them a{" "}
              <a href="#view-keys">view key</a> that reveals only what you choose.
            </p>
            <p>
              The name comes from the music marking <em>sotto voce</em>: &ldquo;in a lowered voice&rdquo;. The whole
              site borrows the language of a score: <em>ƒ</em> (forte) marks the public voice, <em>pp</em> (pianissimo)
              the private one.
            </p>
            <Note>
              {NAME} never asks you to connect a wallet on this site, never asks for a recovery phrase, and never holds your
              keys. Anyone asking for those is not us.
            </Note>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="voices">
            <Head n={2} id="voices">
              <em>ƒ</em> Aloud and <em>pp</em> Hushed
            </Head>
            <table className="doc-table">
              <thead>
                <tr>
                  <th>Detail</th>
                  <th>ƒ Aloud</th>
                  <th>pp Hushed (planned)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Amount</td><td>Public</td><td>Encrypted; readable by sender, recipient and view-key holders</td></tr>
                <tr><td>Sender and recipient</td><td>Public</td><td>Not linked publicly</td></tr>
                <tr><td>Proof that it happened</td><td>Transaction signature</td><td>Valid on-chain proof + optional view key</td></tr>
                <tr><td>Settlement</td><td>Solana, sub-second</td><td>Solana, a little slower (proofs)</td></tr>
                <tr><td>Fees</td><td>Standard Solana fee</td><td>Solana fee + proof verification</td></tr>
                <tr><td>Custody</td><td>Your device</td><td>Your device</td></tr>
              </tbody>
            </table>
            <h3>How Hushed is meant to work</h3>
            <p>
              Hushed is designed on Solana&rsquo;s confidential-transfer machinery for SPL tokens. Balances and amounts are
              stored encrypted on-chain. Each transfer carries zero-knowledge proofs, so validators can check that nobody
              spent money they don&rsquo;t have, without ever reading the numbers.
            </p>
            <p>
              Each account also has an <em>auditor</em> slot. That slot is the foundation for view keys inside the wallet.
            </p>
            <Note mark="Status">
              Hushed is planned for Phase III and will not ship before an independent security review. The final design,
              its limits and the review will be published here first.
            </Note>
            <h3>On screen, too</h3>
            <p>
              Switching to <em>pp</em> in the header also hushes the site. Sample amounts and names are blacked out, the
              coin is tossed over and darkens to graphite. Hover a blacked-out line to peek, as the owner of a wallet could.
            </p>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="today">
            <Head n={3} id="today">
              What works <em>today</em>
            </Head>
            <table className="doc-table">
              <thead>
                <tr>
                  <th>Piece</th>
                  <th>Status</th>
                  <th>Where</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>View keys: seal and open</td><td>Live, working</td><td><Link href="/keys">/keys</Link></td></tr>
                <tr><td>Exposure check</td><td>Live, working</td><td><Link href="/#listen">Home → folio, Listen</Link></td></tr>
                <tr><td>{TICKER} market figures</td><td>Live after launch</td><td><Link href="/#token">Home → folio, $SOTTO</Link></td></tr>
                <tr><td>Wallet beta (Aloud)</td><td>Next</td><td>Phase II</td></tr>
                <tr><td>Hushed transfers</td><td>Planned</td><td>Phase III</td></tr>
              </tbody>
            </table>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="view-keys">
            <Head n={4} id="view-keys">
              View <em>keys</em>
            </Head>
            <p>
              A view key is a link that reveals chosen details of one payment to one person. Your accountant needs the
              amount and the date, but not your address, the other party or your memo.
            </p>
            <h3>Making one</h3>
            <ol>
              <li>Open <Link href="/keys">/keys</Link> and fill in the payment.</li>
              <li>Tick the details the holder may see. Unticked details are left out of the link completely.</li>
              <li>Press <em>Seal view key</em>, then copy the link and send it however you like.</li>
            </ol>
            <h3>What happens underneath</h3>
            <ol>
              <li>The ticked fields are written as a small JSON record.</li>
              <li>
                Your browser makes a fresh 256-bit key. It encrypts the record with <code>AES-256-GCM</code> using the
                built-in WebCrypto API.
              </li>
              <li>
                The link is <code>/keys/open#&lt;payload&gt;.&lt;key&gt;</code>. Everything after <code>#</code> is a URL
                fragment, which browsers never send to any server. Sotto&rsquo;s servers never see the record or the key.
              </li>
              <li>
                GCM is authenticated. If a single character of the link is changed, it refuses to open rather than show
                altered figures.
              </li>
            </ol>
            <Code title="Link format" lang="text">{`
https://<site>/keys/open#<payload>.<key>

payload  base64url( IV[12 bytes] || AES-GCM ciphertext || tag[16 bytes] )
key      base64url( 32 random bytes )
record   { "v": 1, "label": "For my accountant",
           "fields": { "amount": "1,250.00", "asset": "USDC", "date": "2026-11-27" },
           "issued": "2026-11-27T10:00:00.000Z" }`}</Code>
            <Note mark="Mind">
              Anyone holding the full link can read what it reveals, so send it the way you would send a bank statement. A
              link can&rsquo;t be revoked once shared, so reveal only what that person needs.
            </Note>
            <p>
              The code is in <code>src/lib/viewkey.ts</code>. In Phase III the same idea moves into the wallet, backed by
              the on-chain auditor key, so a view key can open real hushed transfers.
            </p>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="listen">
            <Head n={5} id="listen">
              The exposure <em>check</em>
            </Head>
            <p>
              Paste any Solana address on the home page and {NAME} shows what anyone on earth can already read about it. That
              means the SOL balance, how many token accounts it holds, its latest transactions, and the wallets it dealt
              with in the last five.
            </p>
            <p>
              It reads public chain data only, the same as any block explorer. Nothing is signed or stored, and no wallet is
              connected. Your browser asks our server, and our server asks a Solana RPC node, so your IP address is never
              handed to a third-party node.
            </p>
            <p>
              The answer is drawn as a silent waveform, the <em>trace</em>. While it listens, a sweep runs across it. Then each
              transaction becomes a spike, oldest on the left and newest on the right, and the balance, holdings and contacts
              raise the floor. The wallet gets a dynamics marking for how loud it is, from <span className="dyn">ppp</span>{" "}
              (almost silent) to <span className="dyn">ƒƒ</span> (very loud). There is no sound; the site is silent.
            </p>
            <Note>
              Checks are limited to eight a minute per visitor. While the site uses Solana&rsquo;s public RPC node, busy
              moments can return &ldquo;the Solana node is busy&rdquo;; wait a few seconds and try again.
            </Note>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="security">
            <Head n={6} id="security">
              Principles we <em>play</em> by
            </Head>
            <ul>
              <li><strong>Self-custody first.</strong> Keys are created and kept on your device. No account, no email.</li>
              <li><strong>Privacy by choice.</strong> You pick the voice per transfer. Nothing is forced either way.</li>
              <li><strong>Disclosure without exposure.</strong> View keys reveal chosen details to chosen people.</li>
              <li><strong>Minimal data.</strong> The site keeps no logs of addresses you check and sets no tracking cookies.</li>
              <li><strong>Reviewed before it is trusted.</strong> Hushed ships only after an independent review.</li>
              <li><strong>Staged rollout.</strong> Aloud first, Hushed after, with limits raised gradually.</li>
            </ul>
            <h3>How the site is hardened</h3>
            <ul>
              <li>A strict Content Security Policy: scripts only from this site, and the browser may only call this site&rsquo;s own API.</li>
              <li>No wallet connection, no signing requests, no third-party analytics.</li>
              <li>The RPC endpoint and any API keys live only on the server.</li>
              <li>View-key secrets live in the URL fragment and are never transmitted.</li>
            </ul>
            <Note mark="Report">
              Found a problem? Open a private security advisory on the <a href={LINKS.github}>GitHub repository</a>. Please
              don&rsquo;t post it publicly first.
            </Note>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="api">
            <Head n={7} id="api">
              API <em>reference</em>
            </Head>
            <p>
              The site&rsquo;s backend is a set of small, read-only routes. They are public, rate-limited and return JSON.
            </p>

            <h3>GET /api/exposure</h3>
            <p>What the public chain says about an address.</p>
            <table className="doc-table">
              <thead><tr><th>Query</th><th>Type</th><th>Notes</th></tr></thead>
              <tbody><tr><td><code>address</code></td><td>string</td><td>A Solana address (base58, 32 bytes). Required.</td></tr></tbody>
            </table>
            <Code title="Response · 200" lang="json">{`
{
  "address": "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin",
  "sol": 12.5,
  "tokenAccounts": 7,
  "transactions": [
    { "signature": "5h3…", "time": 1795740000, "ok": true }
  ],
  "counterparties": ["4fRa…", "Hq2M…"],
  "moreHistory": true,
  "publicRpc": true
}`}</Code>
            <table className="doc-table">
              <thead><tr><th>Status</th><th>Meaning</th></tr></thead>
              <tbody>
                <tr><td>400</td><td>Not a Solana address.</td></tr>
                <tr><td>429</td><td>More than 8 checks a minute from one visitor.</td></tr>
                <tr><td>502</td><td>The Solana node failed or was busy.</td></tr>
              </tbody>
            </table>

            <h3>GET /api/token</h3>
            <p>Live {TICKER} figures from DexScreener, cached for 30 seconds.</p>
            <Code title="Response · 200" lang="json">{`
{ "status": "prelaunch", "ticker": "${TICKER}" }

{ "status": "live", "ticker": "${TICKER}", "mint": "…pump",
  "priceUsd": 0.0000412, "marketCap": 41200, "volume24h": 18000,
  "change24h": 12.4, "liquidityUsd": 9100, "pairUrl": "https://dexscreener.com/…" }`}</Code>
            <p>
              <code>status</code> is <code>prelaunch</code> before a mint is set, <code>curve</code> while the token is
              still on the pump.fun bonding curve, <code>live</code> once it trades, and <code>unavailable</code> if
              DexScreener can&rsquo;t be reached.
            </p>

            <h3>GET /api/pulse</h3>
            <p>
              The live network readout on the home console: the current slot and transactions per second. One answer is
              cached in memory for 5 seconds and shared by every visitor, so a crowd costs the node one call.
            </p>
            <Code title="Response · 200" lang="json">{`
{ "slot": 318442019, "tps": 3912, "at": "2026-11-27T10:00:00.000Z" }`}</Code>

            <h3>GET /api/health</h3>
            <Code title="Response · 200" lang="json">{`
{ "ok": true, "name": "${NAME}", "time": "2026-11-27T10:00:00.000Z", "privateRpc": false, "mintSet": false }`}</Code>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="build">
            <Head n={8} id="build">
              Run it <em>yourself</em>
            </Head>
            <p>
              The site is a Next.js 16 app in TypeScript. It has no database, and three.js draws the coin. You need Node 20
              or newer.
            </p>
            <Code title="Terminal" lang="bash">{`
git clone ${LINKS.github}.git
cd sotto
npm install
cp .env.example .env.local   # optional, every variable has a default
npm run dev                  # http://localhost:3000`}</Code>
            <table className="doc-table">
              <thead><tr><th>Variable</th><th>Purpose</th></tr></thead>
              <tbody>
                <tr><td><code>NEXT_PUBLIC_SOTTO_MINT</code></td><td>The {TICKER} mint. Empty shows &ldquo;announced at launch&rdquo;.</td></tr>
                <tr><td><code>SOLANA_RPC_URL</code></td><td>Private RPC for the exposure check. Defaults to the public mainnet node.</td></tr>
                <tr><td><code>NEXT_PUBLIC_X_URL</code></td><td>Link to the X account, shown in the footer.</td></tr>
                <tr><td><code>NEXT_PUBLIC_GITHUB_URL</code></td><td>Repository link, shown across the site.</td></tr>
              </tbody>
            </table>
            <h3>Where things live</h3>
            <Code title="Project layout" lang="tree">{`
src/
  app/
    page.tsx            home page: one-screen console over the coin
    docs/page.tsx       this page
    keys/               seal (/keys) and open (/keys/open) view keys
    api/                exposure, token, pulse, health  (the backend)
    globals.css         the whole theme: both voices, type, controls
  components/           coin scene, console + folio, header …
  lib/                  brand, voices, view-key crypto, Solana helpers
  server/               RPC client and rate limiter (server only)
docs/                   ARCHITECTURE.md, DESIGN.md`}</Code>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="token">
            <Head n={9} id="token">
              <em>{TICKER}</em>
            </Head>
            <p>
              {TICKER} is the community coin of {NAME}, launched on pump.fun as a Solana SPL token. It has a fair launch:
              no presale, no team allocation, the same bonding curve for everyone.
            </p>
            <div className="ca" style={{ margin: "8px 0 26px" }}>
              <code>{MINT || "Contract announced at launch. This is the only place it will be posted."}</code>
              {MINT ? <CopyButton value={MINT} /> : <span className="btn" aria-hidden style={{ cursor: "default" }}>Soon</span>}
            </div>
            <ul>
              <li><strong>Planned perks:</strong> early wallet beta access, and a say in what ships next.</li>
              <li><strong>Where:</strong> pump.fun, then PumpSwap once the curve completes. Chart on DexScreener.</li>
              <li>
                <strong>Logo:</strong> a struck coin with <span className="dyn">pp</span> on its face, the score&rsquo;s marking
                for very quiet. Token image in <a href="/brand/token-aloud.png">silver</a> or{" "}
                <a href="/brand/token-hushed.png">graphite</a> (1000&times;1000); the bare mark in{" "}
                <a href="/brand/mark-aloud.png">silver</a> or <a href="/brand/mark-hushed.png">graphite</a> (1024, transparent).
              </li>
            </ul>
            <Note mark="Legal">
              {TICKER} is a memecoin. It carries no promise of value, profit or utility. It is not equity, a security or a
              claim on anything. Nothing on this site is financial advice. Only spend what you could lose.
            </Note>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="roadmap">
            <Head n={10} id="roadmap">
              The <em>score</em>
            </Head>
            <table className="doc-table">
              <thead><tr><th>Part</th><th>What</th><th>Status</th></tr></thead>
              <tbody>
                <tr><td>I. Overture</td><td>Site, docs, exposure check, view-key demo, {TICKER} launch</td><td>Live</td></tr>
                <tr><td>II. Aloud</td><td>Wallet beta with public transfers, who-sees-what preview, receipts</td><td>Next</td></tr>
                <tr><td>III. Hushed</td><td>Shielded transfers, in-wallet view keys, independent security review</td><td>Planned</td></tr>
                <tr><td>IV. Ensemble</td><td>Developer SDK, merchant tools, iOS and Android</td><td>Planned</td></tr>
              </tbody>
            </table>
          </section>

          {/* -------------------------------------------------------------------- */}
          <section className="doc-section" id="glossary">
            <Head n={11} id="glossary">
              <em>Glossary</em>
            </Head>
            <table className="doc-table">
              <tbody>
                <tr><td><em>sotto voce</em></td><td>&ldquo;In a lowered voice.&rdquo; The name.</td></tr>
                <tr><td><em>ƒ</em> forte</td><td>Loud. The Aloud voice: public transfers.</td></tr>
                <tr><td><em>pp</em> pianissimo</td><td>Very quiet. The Hushed voice: private transfers.</td></tr>
                <tr><td>Movement</td><td>One feature of the wallet.</td></tr>
                <tr><td>Score</td><td>The roadmap, and these docs.</td></tr>
                <tr><td><em>tacet</em></td><td>&ldquo;It is silent.&rdquo; Our 404 page.</td></tr>
                <tr><td>View key</td><td>A link revealing chosen details of a payment to one person.</td></tr>
                <tr><td>RPC node</td><td>A server that answers questions about the Solana chain.</td></tr>
              </tbody>
            </table>
            <div className="docs-nextprev">
              <Link className="btn" href="/">
                ← Back to the site
              </Link>
              <Link className="btn btn--solid" href="/keys" style={{ justifyContent: "space-between" }}>
                Seal a view key <span className="arrow">→</span>
              </Link>
            </div>
          </section>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
