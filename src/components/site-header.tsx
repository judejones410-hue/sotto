"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LINKS, TICKER } from "@/lib/brand";
import { ModeSwitch } from "./mode-switch";

/**
 * On the home page the coin's rim is the section navigation, so the header stays sparse:
 * brand, two text links, the voice switch and Buy. Phones get the full-screen menu.
 */
const NAV = [
  { href: "/#voices", label: "Voices" },
  { href: "/#listen", label: "Listen" },
  { href: "/keys", label: "View keys" },
  { href: "/#score", label: "Score" },
  { href: "/#token", label: "Token" },
  { href: "/docs", label: "Docs" },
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
        <Link href="/" className="brand" aria-label="Sotto, home">
          <span className="brand__word">Sotto</span>
          <span className="brand__mark">pp</span>
        </Link>

        <div className="header__end">
          <Link className="header__link label" href="/keys" aria-current={pathname === "/keys" ? "page" : undefined}>
            View keys
          </Link>
          <Link className="header__link label" href="/docs" aria-current={pathname === "/docs" ? "page" : undefined}>
            Docs
          </Link>
          <ModeSwitch />
          <a className="btn" href={LINKS.pumpfun} target="_blank" rel="noreferrer">
            Buy {TICKER} <span className="arrow">↗</span>
          </a>
          <button type="button" className="btn menu-btn" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="menu">
            Menu
          </button>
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
          {NAV.map((item, i) => (
            <li key={item.href}>
              <Link href={item.href} onClick={() => setOpen(false)}>
                <sup>{String(i + 1).padStart(2, "0")}</sup>
                {item.label}
              </Link>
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
