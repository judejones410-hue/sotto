"use client";

import { useSyncExternalStore } from "react";
import { getMode, subscribeMode, type Mode } from "@/lib/mode";

/** The current voice, kept in sync with <html data-mode>. Server render assumes "hushed". */
export function useMode(): Mode {
  return useSyncExternalStore(subscribeMode, getMode, () => "hushed");
}

/** Fires once the visitor has passed the loader (immediately if they already had). */
export function onEntered(callback: () => void): () => void {
  if (document.documentElement.dataset.entered === "1") {
    callback();
    return () => {};
  }
  window.addEventListener("sotto:entered", callback, { once: true });
  return () => window.removeEventListener("sotto:entered", callback);
}
