import "server-only";

/**
 * A fixed-window rate limiter kept in memory.
 *
 * It is per server instance: on Vercel each warm function has its own counter, so the real limit
 * is "N per instance". That is enough to stop one visitor from hammering the public RPC node
 * through us. For a hard global limit, swap this for Redis / Upstash.
 */

const hits = new Map<string, { count: number; resetAt: number }>();

export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    if (hits.size > 5000) prune(now);
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

function prune(now: number) {
  for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
}

/** Best-effort client identifier from the proxy headers Vercel sets. */
export function clientKey(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
}
