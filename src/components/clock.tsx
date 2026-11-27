"use client";

import { useEffect, useState } from "react";

/** Live UTC clock for the footer, ticking each second. Solana runs on UTC, so we do too. */
export function Clock() {
  const [now, setNow] = useState<string>("--:--:--");

  useEffect(() => {
    const tick = () => setNow(new Date().toISOString().slice(11, 19));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return <span suppressHydrationWarning>{now} UTC</span>;
}
