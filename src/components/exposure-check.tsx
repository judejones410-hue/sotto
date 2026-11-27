"use client";

import { useState } from "react";
import { isAddress, shorten } from "@/lib/solana";

type Result = {
  address: string;
  sol: number;
  tokenAccounts: number;
  transactions: { signature: string; time: number | null; ok: boolean }[];
  counterparties: string[];
  moreHistory: boolean;
  publicRpc: boolean;
};

const when = (t: number | null) => (t ? new Date(t * 1000).toISOString().slice(0, 16).replace("T", " ") : "pending");

/**
 * "Listen to a wallet": paste any Solana address and see what anyone on earth can read about it
 * today. Calls our own /api/exposure, which reads public chain data only.
 */
export function ExposureCheck() {
  const [address, setAddress] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  async function listen(e: React.FormEvent) {
    e.preventDefault();
    const value = address.trim();
    if (!isAddress(value)) {
      setState("error");
      setError("That is not a Solana address. It should be 32–44 letters and numbers.");
      return;
    }
    setState("loading");
    try {
      const res = await fetch(`/api/exposure?address=${encodeURIComponent(value)}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Something went wrong.");
      setResult(body as Result);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  }

  return (
    <div className="listen">
      <div style={{ display: "grid", gap: 22 }}>
        <p className="speak">
          Paste any wallet. Hear what <em>everyone</em> can hear.
        </p>
        <p className="soft" style={{ margin: 0, maxWidth: "52ch" }}>
          This reads only what is already public on Solana, exactly what a block explorer shows. Nothing is signed,
          nothing is stored, and you never connect a wallet. It is a short demonstration of why a second voice matters.
        </p>
        <form className="field" onSubmit={listen}>
          <label className="label faint" htmlFor="listen-address">
            Solana address
          </label>
          <div className="input-row">
            <input
              id="listen-address"
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin"
              spellCheck={false}
              autoComplete="off"
            />
            <button className="btn btn--solid" type="submit" disabled={state === "loading"}>
              {state === "loading" ? "Listening…" : "Listen"}
            </button>
          </div>
        </form>
        {state === "error" && (
          <p className="notice label" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="ledger" aria-live="polite">
        <div className="ledger__head label">
          <span>What the chain says aloud</span>
          <span className="faint">{result ? shorten(result.address, 6, 6) : "—"}</span>
        </div>

        {state !== "done" || !result ? (
          <div className="ledger__empty label faint">
            <span className="dyn" style={{ fontSize: 64, color: "var(--ink)" }}>
              ƒ
            </span>
            <span>{state === "loading" ? "Reading the public record…" : "Waiting for an address"}</span>
          </div>
        ) : (
          <>
            <div className="ledger__figures label">
              <div>
                <span className="faint">Balance</span>
                <span className="figure">{result.sol.toLocaleString("en-US", { maximumFractionDigits: 4 })}</span>
                <span className="faint">SOL, visible to all</span>
              </div>
              <div>
                <span className="faint">Token accounts</span>
                <span className="figure">{result.tokenAccounts}</span>
                <span className="faint">holdings listed</span>
              </div>
              <div>
                <span className="faint">Counterparties</span>
                <span className="figure">{result.counterparties.length}</span>
                <span className="faint">in the last 5 transfers</span>
              </div>
            </div>
            <ol className="ledger__list">
              {result.transactions.length === 0 && <li className="faint">No transactions yet. A quiet wallet, for now.</li>}
              {result.transactions.map((tx, i) => (
                <li key={tx.signature}>
                  <span className="faint">{String(i + 1).padStart(2, "0")}</span>
                  <a href={`https://solscan.io/tx/${tx.signature}`} target="_blank" rel="noreferrer" className="link" style={{ justifySelf: "start" }}>
                    {shorten(tx.signature, 8, 8)}
                  </a>
                  <span className="faint">
                    {when(tx.time)}
                    {tx.ok ? "" : " · failed"}
                  </span>
                </li>
              ))}
            </ol>
            {result.counterparties.length > 0 && (
              <div className="label" style={{ padding: "12px 16px", borderTop: "1px solid var(--line)" }}>
                <span className="faint">Seen with: </span>
                {result.counterparties.map((c) => shorten(c)).join(" · ")}
              </div>
            )}
            <div className="label faint" style={{ padding: "12px 16px", borderTop: "1px solid var(--line)" }}>
              {result.moreHistory ? "…and more history beyond these ten. " : ""}All of this is permanent. In Hushed, amounts and
              counterparties would not appear here.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
