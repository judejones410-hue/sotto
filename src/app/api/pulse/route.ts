/**
 * GET /api/pulse
 *
 * The network readout on the home dashboard: current Solana slot and transactions per second.
 *   { slot: number, tps: number | null, at: string }
 *
 * Every visitor's dashboard polls this, so the answer is cached in memory for 5 seconds and
 * shared: a crowd costs the RPC node one call per instance per 5s, not one per visitor.
 */

import { rpc } from "@/server/rpc";

type Sample = { numTransactions: number; samplePeriodSecs: number };
type Pulse = { slot: number; tps: number | null; at: string };

let cached: { value: Pulse; until: number } | null = null;

export async function GET() {
  const now = Date.now();
  if (cached && cached.until > now) return Response.json(cached.value, { headers: { "cache-control": "no-store" } });

  try {
    const [slot, samples] = await Promise.all([
      rpc<number>("getSlot", [{ commitment: "confirmed" }]),
      rpc<Sample[]>("getRecentPerformanceSamples", [1]).catch(() => [] as Sample[]),
    ]);
    const s = samples[0];
    const value: Pulse = {
      slot,
      tps: s && s.samplePeriodSecs ? Math.round(s.numTransactions / s.samplePeriodSecs) : null,
      at: new Date().toISOString(),
    };
    cached = { value, until: now + 5000 };
    return Response.json(value, { headers: { "cache-control": "no-store" } });
  } catch {
    // Serve the last good reading rather than a blank, if there is one.
    if (cached) return Response.json(cached.value, { headers: { "cache-control": "no-store" } });
    return Response.json({ error: "The network is quiet right now." }, { status: 502 });
  }
}
