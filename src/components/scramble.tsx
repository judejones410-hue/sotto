"use client";

import { useEffect, useRef } from "react";

const NOISE = "01";

/**
 * A block of binary that keeps re-dealing a few digits, like a line that is still transmitting.
 * Purely decorative.
 */
export function Binary({ rows = 4, cols = 18, className }: { rows?: number; cols?: number; className?: string }) {
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const grid = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => (Math.random() < 0.3 ? " " : NOISE[(Math.random() * 2) | 0])),
    );
    const paint = () => (el.textContent = grid.map((r) => r.join("")).join("\n"));
    paint();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      for (let i = 0; i < 6; i++) {
        const r = (Math.random() * rows) | 0;
        const c = (Math.random() * cols) | 0;
        grid[r][c] = Math.random() < 0.3 ? " " : NOISE[(Math.random() * 2) | 0];
      }
      paint();
    }, 140);
    return () => clearInterval(id);
  }, [rows, cols]);

  return <pre ref={ref} className={`binary ${className ?? ""}`} aria-hidden style={{ margin: 0 }} />;
}
