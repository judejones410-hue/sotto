/**
 * GET /api/token
 *
 * Live $SOTTO market figures, read from DexScreener's public API and cached for 30 seconds so
 * a busy page doesn't hammer it.
 *
 * Before launch (no NEXT_PUBLIC_SOTTO_MINT set):  { status: "prelaunch", ticker }
 * After launch:
 *   {
 *     status: "live", ticker, mint,
 *     priceUsd: number | null, marketCap: number | null, volume24h: number | null,
 *     change24h: number | null, liquidityUsd: number | null, pairUrl: string | null
 *   }
 * If DexScreener has no pair yet (still on the pump.fun curve), status is "curve".
 */

import { MINT, TICKER } from "@/lib/brand";

type Pair = {
  url?: string;
  priceUsd?: string;
  marketCap?: number;
  fdv?: number;
  volume?: { h24?: number };
  priceChange?: { h24?: number };
  liquidity?: { usd?: number };
};

export async function GET() {
  if (!MINT) return Response.json({ status: "prelaunch", ticker: TICKER });

  try {
    const res = await fetch(`https://api.dexscreener.com/tokens/v1/solana/${MINT}`, {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(6000),
    });
    const pairs = res.ok ? ((await res.json()) as Pair[]) : [];
    if (!pairs.length) return Response.json({ status: "curve", ticker: TICKER, mint: MINT });

    // Several pools can exist; the deepest one has the most honest price.
    const best = pairs.reduce((a, b) => ((b.liquidity?.usd ?? 0) > (a.liquidity?.usd ?? 0) ? b : a));
    return Response.json({
      status: "live",
      ticker: TICKER,
      mint: MINT,
      priceUsd: best.priceUsd ? Number(best.priceUsd) : null,
      marketCap: best.marketCap ?? best.fdv ?? null,
      volume24h: best.volume?.h24 ?? null,
      change24h: best.priceChange?.h24 ?? null,
      liquidityUsd: best.liquidity?.usd ?? null,
      pairUrl: best.url ?? null,
    });
  } catch {
    return Response.json({ status: "unavailable", ticker: TICKER, mint: MINT }, { status: 502 });
  }
}
