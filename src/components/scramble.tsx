"use client";

import { useEffect, useRef } from "react";

const NOISE = "01";

/**
 * Text that starts as binary noise and resolves letter by letter, left to right, when it scrolls
 * into view (the coded asides on the Adrien reference). Screen readers get the real text at once.
 */
export function Scramble({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const draw = (done: number) => {
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        out += i < done || c === " " || c === "\n" ? c : NOISE[(Math.random() * 2) | 0];
      }
      el.textContent = out;
    };

    const run = () => {
      const start = performance.now();
      const step = (t: number) => {
        const done = Math.floor(((t - start) / 900) * text.length);
        draw(done);
        if (done < text.length) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    draw(0);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        run();
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [text]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden>
        {text}
      </span>
    </span>
  );
}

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
