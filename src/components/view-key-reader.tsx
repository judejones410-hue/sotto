"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FIELDS, FIELD_LABELS, open, type Disclosure } from "@/lib/viewkey";

/** Opens a view-key link. The key is read from location.hash and decrypted in this browser. */
export function ViewKeyReader() {
  const [state, setState] = useState<{ kind: "loading" } | { kind: "ok"; d: Disclosure } | { kind: "error"; message: string }>({ kind: "loading" });

  useEffect(() => {
    const read = () => {
      const hash = window.location.hash;
      if (!hash || hash.length < 3) {
        setState({ kind: "error", message: "This page needs a view-key link. Ask the sender for the full link, including everything after the #." });
        return;
      }
      open(hash)
        .then((d) => setState({ kind: "ok", d }))
        .catch((e: Error) => setState({ kind: "error", message: e.message }));
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  if (state.kind === "loading") return <p className="label faint">Unsealing…</p>;

  if (state.kind === "error")
    return (
      <div style={{ display: "grid", gap: 20, maxWidth: 640 }}>
        <p className="notice label" role="alert">
          {state.message}
        </p>
        <div>
          <Link className="btn" href="/keys">
            Make a view key
          </Link>
        </div>
      </div>
    );

  const { d } = state;
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 760 }}>
      <div className="sheet">
        <div className="sheet__head label">
          <span>{d.label || "View key"}</span>
          <span className="soft">Issued {d.issued.slice(0, 10)}</span>
        </div>
        {FIELDS.map((field) => (
          <div className="sheet__row" key={field}>
            <span className="label faint">{FIELD_LABELS[field]}</span>
            <span className="sheet__value">
              {d.fields[field] ? (
                field === "signature" ? (
                  <a className="link" href={`https://solscan.io/tx/${encodeURIComponent(d.fields[field]!)}`} target="_blank" rel="noreferrer">
                    {d.fields[field]}
                  </a>
                ) : (
                  d.fields[field]
                )
              ) : (
                <span className="hush-static">▇▇▇▇▇▇▇▇</span>
              )}
            </span>
            <span className="who">{d.fields[field] ? "Revealed" : "Not shared"}</span>
          </div>
        ))}
      </div>
      <p className="label faint" style={{ margin: 0 }}>
        Decrypted in your browser. The sender chose what you see; the blacked-out details were never in this link. If anyone
        had changed a single character, it would have refused to open.
      </p>
    </div>
  );
}
