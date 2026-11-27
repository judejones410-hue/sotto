import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <>
      <main className="lost">
        <span className="label faint">Error 404 · Tacet</span>
        <h1 className="display">
          This bar is <em>silent.</em>
        </h1>
        <p className="soft" style={{ margin: 0 }}>
          <span className="dyn">tacet</span> — the part rests here. There is no page at this address.
        </p>
        <div>
          <Link className="btn btn--solid" href="/">
            Back to the top
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
