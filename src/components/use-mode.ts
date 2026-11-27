"use client";

import { useSyncExternalStore } from "react";
import { getMode, subscribeMode, type Mode } from "@/lib/mode";

/** The current voice, kept in sync with <html data-mode>. Server render assumes "hushed". */
export function useMode(): Mode {
  return useSyncExternalStore(subscribeMode, getMode, () => "hushed");
}
