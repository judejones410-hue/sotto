import "server-only";

/**
 * Minimal Solana JSON-RPC client, server side only.
 *
 * The browser never calls an RPC node directly (see the CSP in next.config.ts). Keeping RPC on
 * the server means a paid endpoint's URL and key stay secret, and visitors' IPs are not handed
 * to a third-party node.
 */

const DEFAULT_RPC = "https://api.mainnet-beta.solana.com";

export function rpcUrl(): string {
  return process.env.SOLANA_RPC_URL?.trim() || DEFAULT_RPC;
}

export function usingPublicRpc(): boolean {
  return rpcUrl() === DEFAULT_RPC;
}

export class RpcError extends Error {}

/** Calls one RPC method. Times out after 8s so a slow node never hangs a request. */
export async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const res = await fetch(rpcUrl(), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (res.status === 429) throw new RpcError("The Solana node is busy. Try again in a few seconds.");
  if (!res.ok) throw new RpcError(`The Solana node answered ${res.status}.`);

  const body = (await res.json()) as { result?: T; error?: { message: string } };
  if (body.error) throw new RpcError(body.error.message);
  return body.result as T;
}
