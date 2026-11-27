import type { Metadata } from "next";
import Link from "next/link";
import { ViewKeyComposer } from "@/components/view-key-composer";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "View keys",
  description: "Seal a read-only view key that reveals only the payment details you choose. Encrypted in your browser.",
};

export default function KeysPage() {
  return (
    <>
      <main className="keys">
        <div className="eyebrow label">
          <span>Tool — View keys</span>
          <Link href="/docs#view-keys" className="link">How it works ↗</Link>
        </div>
        <h1 className="display">
          Seal a <em>view</em> key.
        </h1>
        <p className="soft" style={{ maxWidth: "60ch", marginTop: 24 }}>
          Fill in a payment, tick what the holder may see, and seal it. You get a link that opens only those details. All of
          this happens in this tab: nothing you type is sent to Sotto or anyone else.
        </p>
        <ViewKeyComposer />
      </main>
      <SiteFooter />
    </>
  );
}
