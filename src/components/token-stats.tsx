"use client";

import { useEffect, useState } from "react";

type TokenData =
  | { status: "prelaunch" | "curve" | "unavailable"; ticker: string }
  | {
      status: "live";
      ticker: string;
      priceUsd: number | null;
      marketCap: number | null;
      volume24h: number | null;
      change24h: number | null;
      liquidityUsd: number | null;
    };

const usd = (n: number | null, digits = 0) =>
  n == null ? "—" : n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits });

/** Live market figures from /api/token, refreshed every 30s. Before launch it says so plainly. */
export function TokenStats({ inline = false }: { inline?: boolean }) {
  const [data, setData] = useState<TokenData | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/token")
        .then((r) => r.json())
        .then((d: TokenData) => alive && setData(d))
        .catch(() => alive && setData({ status: "unavailable", ticker: "" }));
    load();
    const id = setInterval(load, 30_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const live = data?.status === "live" ? data : null;
  const state = !data ? "Listening…" : live ? "Live" : data.status === "curve" ? "On the curve" : data.status === "prelaunch" ? "Pre-launch" : "Feed quiet";

  if (inline)
    return (
      <p className="label token-inline">
        <span className="lamp" data-on={Boolean(live)} /> {state}
        {live && ` · ${usd(live.priceUsd, 8)} · MC ${usd(live.marketCap)}`}
        {live?.change24h != null && ` · ${live.change24h > 0 ? "+" : ""}${live.change24h.toFixed(1)}%`}
      </p>
    );

  return (
    <div className="stats label">
      <div>
        <span className="faint">Price</span>
        <span className="figure">{live ? usd(live.priceUsd, 8) : "—"}</span>
      </div>
      <div>
        <span className="faint">Market cap</span>
        <span className="figure">{live ? usd(live.marketCap) : "—"}</span>
      </div>
      <div>
        <span className="faint">24h volume</span>
        <span className="figure">{live ? usd(live.volume24h) : "—"}</span>
      </div>
      <div>
        <span className="faint">Status</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span className="lamp" data-on={Boolean(live)} /> {state}
          {live?.change24h != null && ` · ${live.change24h > 0 ? "+" : ""}${live.change24h.toFixed(1)}% 24h`}
        </span>
      </div>
    </div>
  );
}
