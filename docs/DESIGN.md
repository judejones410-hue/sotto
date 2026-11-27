# Design system

Sotto borrows the language of a printed score. Every page, control and doc follows these rules. If something new looks like a template, it's wrong.

## References (concept, not copies)

| From | What we took |
|---|---|
| adrienquechon.com | A grey field lit from the middle, high-contrast didone capitals with an italic word swapped in, small mono labels, binary asides, a boxed progress bar, and a big serif goodbye at the end. |
| daikifujita.com | The loader's counter and its bracketed gate, and the two-mode switch idea. |
| rolfjensen.studio | A huge italic wordmark and spaced mono navigation. |
| primal-instinct.net | The home as a one-screen dashboard over a dark, slowly drifting carved disc; the boxed nav; feature cards with a tag, dots and *View more*; a transport player in the corner; and the loader's morphing centre glyph inside a ring of ghost figures. |

## Two voices = two palettes

Everything is themed from `<html data-mode>`. Tokens are in `src/app/globals.css`:

| Token | pp Hushed (default) | ƒ Aloud |
|---|---|---|
| `--bg` | `#121212` graphite | `#e4e2dc` paper |
| `--ink` | `#efede7` | `#141413` |
| `--signal` | `#cfe3ee` frost | `#c2410c` vermilion |

`--signal` is the only colour. It is used for "live" lamps and focus rings, nothing else.

## Type

- **Boska** (Fontshare): anything that *speaks*. That means headlines (uppercase, weight 300, tight leading), the italic swash word inside them (`<em>`), the dynamics marks `ƒ` and `pp` (`.dyn`), and the reading text in the docs.
- **Fragment Mono**: anything that *labels, counts or measures*. That means nav, buttons, labels, tables, code and body copy on the home page.
- Never add a third family. Never use a system sans.

## Controls

- **Buttons (`.btn`) are crop marks.** Four corner ticks frame the label like registration marks on a printed sheet. On hover the ticks lengthen and a fill wipes in from the left. `.btn--solid` starts filled. **No pills, no circles, no rounded corners anywhere.**
- **Voice switch (`.switch`):** two cells marked `ƒ` / `pp`, with a sliding filled thumb.
- **Inputs (`.input`):** hairline box, mono text, and the border darkens on focus.
- **Checkboxes (`.check`):** a drawn tall square with a solid bar, never the browser default.
- **FAQ:** `<details>` with a drawn plus/minus in a square.
- **Redaction (`.hush`):** in Hushed, private values become solid ink bars. Hover peeks.

## Layout: a console over the coin

The home page is one screen that never scrolls (`components/console.tsx`). Nothing pages; everything is reached from fixed controls:

1. **The coin is the backdrop.** One struck coin fills the screen, filmed close under a single raking light so its relief reads like carved stone. The logo, the dynamics marks (ppp … fff) in a ring of cells, the motto and a five-line staff are engraved on its face. The HUD never covers a wordmark; the wordmark *is* the coin.
2. **Shots, not pages.** The camera drifts between five framings of the coin. Each feature card picks one, so the backdrop changes as the cards turn.
3. **The HUD.** Top left: the boxed nav and, under it, a live readout (slot, TPS, token state, voice). Centre top: the wordmark. Foot: the pitch on the left, a feature card on the right (plate, cut-corner tag, title, square dots, *View more*), a hairline across, then *Legals* with the UTC clock and the score player.
4. **The folio.** A panel from the right (below the header) holds every section, one at a time, with its own tab strip and previous/next. Widgets drawn for a circle (the movements dial, the score ring) sit on round plates. The coin steps left while it is open.

On phones the HUD stacks along the foot, the readout shrinks to one line and the folio takes the full width.

Inner pages (docs, view keys) use hairlines (`--line`) instead of boxes, and numbered eyebrows. A film-grain overlay sits on every page.

## Motion

- Easing `cubic-bezier(0.7, 0, 0.2, 1)` for wipes, and `cubic-bezier(0.16, 1, 0.3, 1)` for reveals.
- The camera eases between shots (no cuts) and dollies in from the dark on entry. Cards and folio panels arrive by un-blurring a few pixels upward.
- Binary asides keep re-dealing a few digits (`<Binary>`).
- `prefers-reduced-motion` turns all of it off.

## Voice and copy

Short, plain sentences, with music words used sparingly: movements, score, tacet (our 404), forte/pianissimo. Be honest about status: anything not live says *planned* or *next*.
