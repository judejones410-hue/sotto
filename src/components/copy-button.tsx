"use client";

import { useState } from "react";

/** Copies `value` and confirms in place for two seconds. */
export function CopyButton({ value, label = "Copy", className = "btn" }: { value: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      window.prompt("Copy this:", value);
    }
  }

  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      {done ? "Copied ✓" : label}
    </button>
  );
}
