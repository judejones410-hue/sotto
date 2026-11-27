/**
 * Brand constants: the one place to rename the project, change the ticker or add links.
 * Everything public (header, footer, docs, metadata) reads from here.
 */

export const NAME = "Sotto";
export const TICKER = "$SOTTO";

/** From the music marking "sotto voce": in a lowered voice. */
export const TAGLINE = "Pay sotto voce.";
export const DESCRIPTION =
  "Sotto is a self-custody Solana wallet with two voices: Aloud, for ordinary public transfers, and Hushed, for transfers whose amounts and counterparties stay off the public record.";

/** The $SOTTO mint. Empty until launch; the UI then shows "announced at launch". */
export const MINT = process.env.NEXT_PUBLIC_SOTTO_MINT?.trim() ?? "";

export const LINKS = {
  x: process.env.NEXT_PUBLIC_X_URL?.trim() || "",
  github: process.env.NEXT_PUBLIC_GITHUB_URL?.trim() || "https://github.com/judejones410-hue/sotto",
  pumpfun: MINT ? `https://pump.fun/coin/${MINT}` : "https://pump.fun",
  dexscreener: MINT ? `https://dexscreener.com/solana/${MINT}` : "",
} as const;
