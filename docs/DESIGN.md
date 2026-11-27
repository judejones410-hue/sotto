# Design system

Sotto borrows the language of a printed score. Every page, control and doc follows these rules. If something new looks like a template, it's wrong.

## References (concept, not copies)

| From | What we took |
|---|---|
| adrienquechon.com | A grey field lit from the middle, high-contrast didone capitals with an italic word swapped in, small mono labels, binary asides, a boxed progress bar, and a big serif goodbye at the end. |
| daikifujita.com | The loader (a lone counter crossing a dark field, then a bracketed gate), the two-mode switch idea, the frosted-iridescent object and the giant marquee. |
| rolfjensen.studio | A huge italic wordmark with a 3D object sitting over it, and spaced mono navigation. |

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

## Layout

- Hairlines (`--line`) instead of boxes. Sections open with an *eyebrow*: a numbered label on the left, a note on the right, and a rule underneath.
- Sections are numbered in Roman numerals, like movements.
- A film-grain overlay sits on every page.

## Motion

- Easing `cubic-bezier(0.7, 0, 0.2, 1)` for wipes, and `cubic-bezier(0.16, 1, 0.3, 1)` for reveals.
- Text that resolves out of binary (`<Scramble>`). Reveal-on-scroll (`.reveal`).
- `prefers-reduced-motion` turns all of it off.

## Voice and copy

Short, plain sentences, with music words used sparingly: movements, score, tacet (our 404), forte/pianissimo. Be honest about status: anything not live says *planned* or *next*.
