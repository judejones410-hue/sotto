/**
 * GET /api/exposure?address=<solana address>
 *
 * "What can anyone hear about this wallet?" Reads only public chain data: what any block
 * explorer shows, without signing anything or touching keys. It powers the exposure check on the
 * home page and shows why Hushed transfers matter.
 *
 * Response 200:
 *   {
 *     address: string,
 *     sol: number,                 // SOL balance
 *     tokenAccounts: number,       // SPL token accounts this wallet owns
 *     transactions: {              // most recent first, up to 10
 *       signature: string, time: number | null, ok: boolean
 *     }[],
 *     counterparties: string[],    // wallets seen in the 5 latest transactions
 *     moreHistory: boolean,        // true if the wallet has more than 10 transactions
 *     publicRpc: boolean           // true while using the rate-limited public node
 *   }
 * Errors: 400 bad address · 429 too many checks · 502 the Solana node failed.
 */

import { isAddress, LAMPORTS_PER_SOL } from "@/lib/solana";
import { rpc, RpcError, usingPublicRpc } from "@/server/rpc";
import { allow, clientKey } from "@/server/rate-limit";

const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022 = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";

/** Program and system accounts that show up in transactions but are not people. */
const NOT_A_COUNTERPARTY = new Set([
  "11111111111111111111111111111111",
  "ComputeBudget111111111111111111111111111111",
  TOKEN_PROGRAM,
  TOKEN_2022,
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
  "SysvarRent111111111111111111111111111111111",
  "SysvarC1ock11111111111111111111111111111111",
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
  "Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo",
]);

type Signature = { signature: string; blockTime: number | null; err: unknown };
type ParsedKey = { pubkey: string; signer: boolean; writable: boolean };
type ParsedTx = { transaction: { message: { accountKeys: ParsedKey[] } } } | null;

export async function GET(request: Request) {
  const address = new URL(request.url).searchParams.get("address")?.trim() ?? "";
  if (!isAddress(address)) {
    return Response.json({ error: "That is not a Solana address." }, { status: 400 });
  }
  if (!allow(`exposure:${clientKey(request.headers)}`, 8, 60_000)) {
    return Response.json({ error: "Easy. Eight checks a minute, then breathe." }, { status: 429 });
  }

  try {
    // Token counts are a nice-to-have: if either lookup fails, count it as zero rather than
    // failing the whole check. Balance and history are required.
    const tokenAccounts = (programId: string) =>
      rpc<{ value: unknown[] }>("getTokenAccountsByOwner", [address, { programId }, { encoding: "base64", dataSlice: { offset: 0, length: 0 } }]).catch(
        () => ({ value: [] }),
      );
    const [balance, tokens, tokens22, signatures] = await Promise.all([
      rpc<{ value: number }>("getBalance", [address, { commitment: "confirmed" }]),
      tokenAccounts(TOKEN_PROGRAM),
      tokenAccounts(TOKEN_2022),
      rpc<Signature[]>("getSignaturesForAddress", [address, { limit: 11 }]),
    ]);

    // Look inside the 5 newest transactions for the other writable accounts: the wallets
    // this address paid or was paid by. Failures here are tolerated; the rest still returns.
    const latest = signatures.slice(0, 5);
    const txs = await Promise.allSettled(
      latest.map((s) =>
        rpc<ParsedTx>("getTransaction", [s.signature, { encoding: "jsonParsed", maxSupportedTransactionVersion: 0, commitment: "confirmed" }]),
      ),
    );
    const counterparties = new Set<string>();
    for (const tx of txs) {
      if (tx.status !== "fulfilled" || !tx.value) continue;
      for (const key of tx.value.transaction.message.accountKeys) {
        if (key.writable && key.pubkey !== address && !NOT_A_COUNTERPARTY.has(key.pubkey)) counterparties.add(key.pubkey);
      }
    }

    return Response.json(
      {
        address,
        sol: balance.value / LAMPORTS_PER_SOL,
        tokenAccounts: tokens.value.length + tokens22.value.length,
        transactions: signatures.slice(0, 10).map((s) => ({ signature: s.signature, time: s.blockTime, ok: !s.err })),
        counterparties: [...counterparties].slice(0, 12),
        moreHistory: signatures.length > 10,
        publicRpc: usingPublicRpc(),
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    const message = error instanceof RpcError ? error.message : "The Solana node could not be reached.";
    return Response.json({ error: message }, { status: 502 });
  }
}
