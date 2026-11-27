/**
 * GET /api/health
 * Liveness probe for uptime monitors. Reports whether a private RPC and the mint are configured,
 * never their values.
 */

import { MINT, NAME } from "@/lib/brand";
import { usingPublicRpc } from "@/server/rpc";

export function GET() {
  return Response.json(
    { ok: true, name: NAME, time: new Date().toISOString(), privateRpc: !usingPublicRpc(), mintSet: Boolean(MINT) },
    { headers: { "cache-control": "no-store" } },
  );
}
