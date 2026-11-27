"use client";

import { useState } from "react";
import { FIELDS, FIELD_LABELS, seal, type Field } from "@/lib/viewkey";
import { CopyButton } from "./copy-button";

const PLACEHOLDERS: Record<Field, string> = {
  amount: "1,250.00",
  asset: "USDC",
  from: "Your address or name",
  to: "Recipient address or name",
  memo: "Invoice 0142, November",
  signature: "Transaction signature",
  date: "2026-11-27",
};

/**
 * Builds a view key: fill a payment record, tick what to reveal, get a link.
 * Encryption happens here in the browser (see src/lib/viewkey.ts); nothing is sent anywhere.
 */
export function ViewKeyComposer() {
  const [label, setLabel] = useState("For my accountant");
  const [values, setValues] = useState<Record<Field, string>>(() => Object.fromEntries(FIELDS.map((f) => [f, ""])) as Record<Field, string>);
  const [reveal, setReveal] = useState<Record<Field, boolean>>(
    () => Object.fromEntries(FIELDS.map((f) => [f, f === "amount" || f === "asset" || f === "date"])) as Record<Field, boolean>,
  );
  const [link, setLink] = useState("");
  const [error, setError] = useState("");

  const chosen = FIELDS.filter((f) => reveal[f] && values[f].trim());

  async function make(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!chosen.length) {
      setError("Tick at least one filled-in detail to reveal.");
      return;
    }
    const fields = Object.fromEntries(chosen.map((f) => [f, values[f].trim()]));
    const fragment = await seal({ v: 1, label: label.trim().slice(0, 80), fields, issued: new Date().toISOString() });
    setLink(`${window.location.origin}/keys/open#${fragment}`);
  }

  return (
    <div className="keys__grid">
      <form className="form" onSubmit={make}>
        <div className="field">
          <label className="label faint" htmlFor="vk-label">
            Who is this key for?
          </label>
          <input id="vk-label" className="input" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={80} />
        </div>
        <p className="label faint" style={{ margin: "8px 0 0" }}>
          Fill the payment. Tick ■ the details this key may reveal.
        </p>
        {FIELDS.map((field) => (
          <div className="form__row" key={field}>
            <input
              type="checkbox"
              className="check"
              aria-label={`Reveal ${FIELD_LABELS[field]}`}
              checked={reveal[field]}
              onChange={(e) => {
                setReveal({ ...reveal, [field]: e.target.checked });
                setLink("");
              }}
            />
            <div className="field">
              <label className="label faint" htmlFor={`vk-${field}`}>
                {FIELD_LABELS[field]}
                {!reveal[field] && " · stays hushed"}
              </label>
              <input
                id={`vk-${field}`}
                className="input"
                value={values[field]}
                placeholder={PLACEHOLDERS[field]}
                onChange={(e) => {
                  setValues({ ...values, [field]: e.target.value });
                  setLink("");
                }}
                spellCheck={false}
                autoComplete="off"
              />
            </div>
          </div>
        ))}
        {error && (
          <p className="notice label" role="alert">
            {error}
          </p>
        )}
        <div>
          <button type="submit" className="btn btn--solid">
            Seal view key
          </button>
        </div>
      </form>

      <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
        <div className="sheet">
          <div className="sheet__head label">
            <span>What the holder will see</span>
            <span className="soft">{chosen.length} of {FIELDS.length}</span>
          </div>
          {FIELDS.map((field) => {
            const shown = reveal[field] && values[field].trim();
            return (
              <div className="sheet__row" key={field}>
                <span className="label faint">{FIELD_LABELS[field]}</span>
                <span className="sheet__value">{shown ? values[field] : <span className="faint">— not in this key —</span>}</span>
                <span className="who">{shown ? "Revealed" : "Hushed"}</span>
              </div>
            );
          })}
        </div>

        {link ? (
          <div className="result-link">
            <span className="label">View key sealed</span>
            <code>{link}</code>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <CopyButton value={link} label="Copy link" className="btn btn--solid" />
              <a className="btn" href={link} target="_blank" rel="noreferrer">
                Open it <span className="arrow">↗</span>
              </a>
            </div>
            <span className="label faint">
              Anyone with this link can read the revealed details. The key lives after the # and never reaches a server.
            </span>
          </div>
        ) : (
          <p className="label faint" style={{ margin: 0 }}>
            Unticked details are not hidden inside the link. They are left out of it entirely.
          </p>
        )}
      </div>
    </div>
  );
}
