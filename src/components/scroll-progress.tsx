"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** The thin boxed progress bar under the logo (after the Adrien reference), with a % readout. */
export function ScrollProgress() {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const pct = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      ref.current?.style.setProperty("--p", p.toFixed(4));
      if (pct.current) pct.current.textContent = `${Math.round(p * 100)}%`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // On the home page the coin's rim shows where you are instead.
  if (pathname === "/") return null;

  return (
    <div className="progress" ref={ref} aria-hidden>
      <div className="progress__bar">
        <div className="progress__fill" />
      </div>
      <span className="progress__pct label" ref={pct}>
        0%
      </span>
    </div>
  );
}
