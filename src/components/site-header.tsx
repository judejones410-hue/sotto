"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LINKS, TICKER } from "@/lib/brand";
import { ModeSwitch } from "./mode-switch";

/**
 * The header, the same on every page (after the boxed nav on primal-instinct.net):
 *   left    one hairline box of cells: the pp home mark, then the sections
 *   centre  the wordmark
 *   right   the voice switch and Buy
 * The /#… links open the home console's folio on that section; they are plain <a> tags so the
 * browser fires `hashchange` when you are already on the home page. Phones get the full-screen menu.
 */
const NAV = [
  { href: "/#voices", label: "Voices" },
  { href: "/#listen", label: "Listen" },
  { href: "/keys", label: "Keys", page: true },
  { href: "/#token", label: "Token" },
  { href: "/docs", label: "Docs", page: true },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the menu on navigation and with Escape; lock scroll while it is open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="header">
        <nav className="seg label" aria-label="Primary">
          <Link href="/" className="seg__home" aria-label="Sotto, home" aria-current={pathname === "/" ? "page" : undefined}>
            <span className="dyn">pp</span>
          </Link>
          {NAV.map((item) =>
            item.page ? (
              <Link key={item.href} href={item.href} className="seg__link" aria-current={pathname === item.href ? "page" : undefined}>
                {item.label}
              </Link>
            ) : (
              <a key={item.href} href={item.href} className="seg__link">
                {item.label}
              </a>
            ),
          )}
          <button type="button" className="seg__menu" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="menu">
            Menu
          </button>
        </nav>

        <Link href="/" className="brand header__brand" tabIndex={-1} aria-hidden>
          <span className="brand__word">Sotto</span>
        </Link>

        <div className="header__end">
          <ModeSwitch />
          <a className="btn header__buy" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
            Buy {TICKER} <span className="arrow">↗</span>
          </a>
        </div>
      </header>

      <div className="menu" id="menu" data-open={open} aria-hidden={!open} inert={!open}>
        <div className="menu__top">
          <span className="brand">
            <span className="brand__word">Sotto</span>
            <span className="brand__mark">pp</span>
          </span>
          <button type="button" className="btn" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <ol className="menu__list">
          {[{ href: "/", label: "Home" }, ...NAV].map((item, i) => (
            <li key={item.href}>
              <a href={item.href} onClick={() => setOpen(false)}>
                <sup>{String(i + 1).padStart(2, "0")}</sup>
                {item.label}
              </a>
            </li>
          ))}
        </ol>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <ModeSwitch />
          <a className="btn btn--solid" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
            Buy {TICKER} <span className="arrow">↗</span>
          </a>
        </div>
      </div>
    </>
  );
}
