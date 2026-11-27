"use client";

import type { Mode } from "@/lib/mode";
import { useMode } from "./use-mode";

/** "● Speaking now" when this voice is the active one, otherwise a dim lamp. */
export function VoiceLamp({ voice }: { voice: Mode }) {
  const on = useMode() === voice;
  return (
    <>
      <span className="lamp" data-on={on} /> {on ? "Speaking now" : "Resting"}
    </>
  );
}
