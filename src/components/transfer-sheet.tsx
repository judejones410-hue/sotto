"use client";

import { DYNAMICS } from "@/lib/mode";
import { useMode } from "./use-mode";

/**
 * A sample transfer shown the way the chosen voice treats it. Each row says who can read that
 * detail. In Hushed the private rows are redacted (hover to peek, as the owner could).
 */
const ROWS = [
  { label: "Amount", value: "1,250.00 USDC", hushed: "You + recipient" },
  { label: "To", value: "9xQe…Vk7m (Studio Vale)", hushed: "You + recipient" },
  { label: "From", value: "4fRa…2pLc (you)", hushed: "You + recipient" },
  { label: "Memo", value: "Invoice 0142, November", hushed: "You + recipient" },
  { label: "Settled", value: "Solana · slot 318,442,019", hushed: "Everyone" },
];

export function TransferSheet() {
  const mode = useMode();
  const hushed = mode === "hushed";

  return (
    <div className="sheet" aria-label="Sample transfer">
      <div className="sheet__head label">
        <span>
          Transfer N°0142 &nbsp;<span className="dyn" style={{ fontSize: 15 }}>{DYNAMICS[mode].mark}</span>
        </span>
        <span className="soft">{hushed ? "Hushed · off the record" : "Aloud · on the record"}</span>
      </div>
      {ROWS.map((row) => {
        const isPrivate = hushed && row.hushed !== "Everyone";
        return (
          <div className="sheet__row" key={row.label}>
            <span className="label faint">{row.label}</span>
            <span className={`sheet__value ${isPrivate ? "hush" : ""}`}>{row.value}</span>
            <span className="who">{hushed ? row.hushed : "Everyone"}</span>
          </div>
        );
      })}
    </div>
  );
}
