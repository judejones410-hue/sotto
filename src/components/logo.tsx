/**
 * The Sotto mark: a struck coin with "pp" on its face. "pp" (pianissimo) is the score's marking
 * for very quiet, which is what sotto voce asks for; the coin is the same one on the home page.
 *
 * Drawn in currentColor with the letters cut out in the page background, so it inverts with the
 * voice: a dark coin on paper in Aloud, a silver coin on graphite in Hushed. The PNG versions for
 * the token, the favicon and the share card live in public/brand and src/app (see docs/DESIGN.md).
 */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="48" fill="currentColor" />
      <circle cx="50" cy="50" r="42.5" fill="none" stroke="var(--bg)" strokeWidth="1.6" />
      <text x="50.6" y="61" textAnchor="middle" fontStyle="italic" fontWeight="700" fontSize="52" letterSpacing="-4.8" fill="var(--bg)">
        pp
      </text>
    </svg>
  );
}

/** The mark beside the wordmark. */
export function Logo() {
  return (
    <span className="brand">
      <Mark />
      <span className="brand__word">Sotto</span>
    </span>
  );
}
