import type { Metadata } from "next";
import { ViewKeyReader } from "@/components/view-key-reader";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Open a view key",
  // A view-key page holds nothing on the server, but there is no reason for it to be indexed.
  robots: { index: false, follow: false },
};

export default function OpenKeyPage() {
  return (
    <>
      <main className="keys">
        <div className="eyebrow label">
          <span>Tool — View key</span>
          <span className="faint">Read-only · decrypted in this browser</span>
        </div>
        <h1 className="display" style={{ marginBottom: "clamp(40px, 6vw, 72px)" }}>
          Shared <em>with you.</em>
        </h1>
        <ViewKeyReader />
      </main>
      <SiteFooter />
    </>
  );
}
