# Design system

Sotto borrows the language of a printed score. Every page, control and doc follows these rules. If something new looks like a template, it's wrong.

## References (concept, not copies)

| From | What we took |
|---|---|
| adrienquechon.com | A grey field lit from the middle, high-contrast didone capitals with an italic word swapped in, small mono labels, binary asides, a boxed progress bar, and a big serif goodbye at the end. |
| daikifujita.com | The two-mode switch idea. |
| rolfjensen.studio | A huge italic wordmark and spaced mono navigation. |
| primal-instinct.net | The home as a one-screen dashboard over a dark, slowly drifting carved disc; the boxed nav; feature cards with a tag, dots and *View more*; and a morphing centre glyph (ours plays on every change of voice). |

## Two voices = two palettes

Everything is themed from `<html data-mode>`. Tokens are in `src/app/globals.css`:

| Token | pp Hushed (default) | ƒ Aloud |
|---|---|---|
| `--bg` | `#121212` graphite | `#e4e2dc` paper |
| `--ink` | `#efede7` | `#141413` |
| `--signal` | `#cfe3ee` frost | `#c2410c` vermilion |

`--signal` is the only colour. It is used for "live" lamps and focus rings, nothing else.

## Type

- **Boska** (Fontshare): anything that *speaks*. That means headlines (uppercase, weight 400 so they read bright over the coin, tight leading), the italic swash word inside them (`<em>`), the dynamics marks `ƒ` and `pp` (`.dyn`), and the reading text in the docs.
- **Fragment Mono**: anything that *labels, counts or measures*. That means nav, buttons, labels, tables, code and body copy on the home page.
- Never add a third family. Never use a system sans.

## Controls

- **Buttons (`.btn`) are crop marks.** Four corner ticks frame the label like registration marks on a printed sheet. On hover the ticks lengthen and a fill wipes in from the left. `.btn--solid` starts filled. **No pills, no circles, no rounded corners anywhere.**
- **Voice switch (`.switch`):** two cells marked `ƒ` / `pp`, with a sliding filled thumb.
- **Inputs (`.input`):** hairline box, mono text, and the border darkens on focus.
- **Checkboxes (`.check`):** a drawn tall square with a solid bar, never the browser default.
- **FAQ:** `<details>` with a drawn plus/minus in a square.
- **Redaction (`.hush`):** in Hushed, private values become solid ink bars. Hover peeks.

## Logo

A struck coin with **pp** on its face, set in Boska bold italic. *pp* (pianissimo) is the score's marking for very quiet, which is what *sotto voce* asks for, and the coin is the same one the home page is built round. It is round on purpose: pump.fun crops token images to a circle.

| File | Use |
| --- | --- |
| `src/components/logo.tsx` | `<Mark />` and `<Logo />` (mark + wordmark) in the header and menu. Drawn in `currentColor` with the letters cut out in `--bg`, so it inverts with the voice. |
| `public/brand/token-aloud.png`, `token-hushed.png` | 1000×1000 token images: silver or graphite coin on black. |
| `public/brand/mark-aloud.png`, `mark-hushed.png` | 1024 px mark on transparent. |
| `src/app/icon.png`, `apple-icon.png` | Favicon and home-screen icon (Next serves them by file name). |
| `src/app/opengraph-image.png` | 1200×630 share card: the coin, the wordmark, the line. |

Rules: never stretch or recolour the coin beyond silver, graphite and ink; keep the letters cut out (they are the background showing through); give it at least a quarter of its width as clear space.

## Layout: a console over the coin

The home page is one screen that never scrolls (`components/console.tsx`). Nothing pages; everything is reached from fixed controls:

1. **The coin is the backdrop.** One struck coin fills the screen, filmed close under a single raking light so its relief reads like carved stone. The logo, the dynamics marks (ppp … fff) in a ring of cells, the motto and a five-line staff are engraved on its face. The HUD never covers a wordmark; the wordmark *is* the coin.
2. **Shots, not pages.** The camera drifts between five framings of the coin. Each feature card picks one, so the backdrop changes as the cards turn.
3. **The HUD.** Top left: the boxed nav and, under it, a live readout (slot, TPS, token state, voice). Centre top: the wordmark. Foot: the pitch on the left, a feature card on the right (plate, cut-corner tag, title, square dots, *View more*), a hairline across, then *Legals* with the UTC clock. There is no sound on the site.
4. **The folio.** A panel from the right (below the header) holds every section, one at a time, with its own tab strip and previous/next. Widgets drawn for a circle (the movements dial, the score ring) sit on round plates. The coin steps left while it is open.

On phones the HUD stacks along the foot, the readout shrinks to one line and the folio takes the full width.

Inner pages (docs, view keys) use hairlines (`--line`) instead of boxes, and numbered eyebrows. A film-grain overlay sits on every page.

## Motion

- Easing `cubic-bezier(0.7, 0, 0.2, 1)` for wipes, and `cubic-bezier(0.16, 1, 0.3, 1)` for reveals.
- No loading screen. On load the coin drops in tumbling and wobbles flat like a coin settling on a table, the camera dollies in, the five-line staff draws itself across the deck and the HUD cascades up.
- The camera eases between shots (no cuts). Cards wipe in left to right; folio panels un-blur a few pixels upward.
- The coin: the key light slowly circles and a glint crosses the face every nine seconds.
- Changing voice plays as a dynamics marking in the middle of the screen: a crescendo (pp → p → mp → mf → ƒ with an opening hairpin) up to Aloud, a diminuendo back down to Hushed, while the coin is tossed.
- *sotto voce* in the headline keeps lowering its voice (a slow fade and back). In Hushed, "nobody else's business" is redacted by a wiping bar every few seconds.
- The coin is a rigid body (`src/lib/coin-physics.ts`): grab it and it turns freely under the pointer, let go and it keeps spinning, flick up or tap to toss it; it bounces and rattles flat on landing.
- Binary asides keep re-dealing a few digits (`<Binary>`).
- Listen draws a silent waveform (the trace): a sweep while it scans, then the wallet's own spikes, springing into place, with a dynamics marking for how loud it is (ppp … ƒƒ). The Listen card's bars breathe on the deck. No sound anywhere.
- `prefers-reduced-motion` turns all of it off.

## Voice and copy

Short, plain sentences, with music words used sparingly: movements, score, tacet (our 404), forte/pianissimo. Be honest about status: anything not live says *planned* or *next*.
