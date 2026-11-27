/**
 * The two voices.
 *
 *   aloud  (ƒ, forte)       light paper theme. Transfers are public, like any Solana wallet.
 *   hushed (pp, pianissimo) dark theme. Amounts and counterparties are hidden on screen,
 *                           mirroring what Hushed transfers hide on-chain.
 *
 * The current voice lives on <html data-mode="..."> so CSS can theme the whole site with no
 * React re-render, and in localStorage so it survives reloads. Components that need to react
 * in JS (the 3D coin, the switch) subscribe through `subscribeMode`.
 */

export type Mode = "aloud" | "hushed";

export const MODE_KEY = "sotto.mode";
/** sessionStorage flag: the loader has been passed this session. */
export const ENTERED_KEY = "sotto.entered";
const EVENT = "sotto:mode";

export const DYNAMICS: Record<Mode, { mark: string; label: string; meaning: string }> = {
  aloud: { mark: "ƒ", label: "Aloud", meaning: "forte · public" },
  hushed: { mark: "pp", label: "Hushed", meaning: "pianissimo · private" },
};

export function getMode(): Mode {
  if (typeof document === "undefined") return "hushed";
  return document.documentElement.dataset.mode === "aloud" ? "aloud" : "hushed";
}

export function setMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Private windows can refuse storage; the theme still switches for this page view.
  }
  window.dispatchEvent(new CustomEvent<Mode>(EVENT, { detail: mode }));
}

export function subscribeMode(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

/**
 * Runs inline in <head> before first paint, so the page never flashes the wrong theme and the
 * loader never flashes for someone who already entered this session.
 * Kept as a plain string because it must execute before React loads.
 */
export const BOOT_SCRIPT = `(function(){try{var d=document.documentElement;var m=localStorage.getItem("${MODE_KEY}");d.dataset.mode=m==="aloud"?"aloud":"hushed";if(sessionStorage.getItem("${ENTERED_KEY}"))d.dataset.entered="1";}catch(e){document.documentElement.dataset.mode="hushed";}})();`;
