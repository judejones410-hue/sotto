"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades every `.reveal` element up as it scrolls into view. One observer for the whole page,
 * re-armed on each client navigation.
 */
export function Reveals() {
  const pathname = usePathname();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.shown = "true";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll(".reveal:not([data-shown])").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
