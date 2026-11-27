import Link from "next/link";
import { LINKS, NAME, TICKER } from "@/lib/brand";
import { Clock } from "./clock";

/** Footer for every page: back-to-top, contact line, links, a live UTC clock and the disclaimer. */
export function SiteFooter() {
  return (
    <footer>
      <div className="footer label">
        <a href="#top" className="footer__up" aria-label="Back to top">
          ↑
        </a>
        <div className="footer__col">
          <span>Keep it quiet.</span>
          <span className="soft">Self-custody. Two voices. One wallet.</span>
        </div>
        <div className="footer__col">
          <span className="faint">Read</span>
          <Link href="/docs">Docs ↗</Link>
          <Link href="/keys">View keys</Link>
          <a href={LINKS.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        </div>
        <div className="footer__col">
          <span className="faint">Market</span>
          <a href={LINKS.pumpfun} target="_blank" rel="noreferrer">
            {TICKER} on pump.fun ↗
          </a>
          {LINKS.dexscreener && (
            <a href={LINKS.dexscreener} target="_blank" rel="noreferrer">
              Chart ↗
            </a>
          )}
          {LINKS.x && (
            <a href={LINKS.x} target="_blank" rel="noreferrer">
              X ↗
            </a>
          )}
        </div>
        <div className="footer__col" style={{ textAlign: "right" }}>
          <span className="faint">Solana time</span>
          <Clock />
        </div>
      </div>
      <div className="footer__legal label faint">
        <p>
          {NAME} is in development. Hushed mode and view keys on the wallet are planned features, not live. {TICKER} is a
          memecoin with no promise of value, profit or utility; it is not equity or a security. Nothing here is financial
          advice. We will never ask for your recovery phrase.
        </p>
        <span>© {new Date().getFullYear()} {NAME}</span>
      </div>
    </footer>
  );
}
