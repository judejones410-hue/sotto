# Architecture

Sotto's site is a single **Next.js 16** (App Router, TypeScript) app with no database. This file explains how the parts fit together. For the visual system, see [DESIGN.md](DESIGN.md).

```
 Browser                                   Server (Vercel functions)          Outside
 ───────────────────────────────────────   ──────────────────────────────     ───────────────
 Header voice switch → <html data-mode>
 Coin (three.js, lazy)
 Readout ────────── GET /api/pulse ─────▶  5s shared cache → rpc.ts ───────▶ Solana RPC
  ListenCompact ──── GET /api/exposure ──▶  rate limit → rpc.ts ─────────────▶ Solana RPC
 TokenStats ─────── GET /api/token ─────▶  30s cache ───────────────────────▶ DexScreener
 ViewKeyComposer ── WebCrypto (local) ──✕  (never reaches the server)
 ViewKeyReader ──── reads location.hash ─✕
```

## Frontend

| Piece | File | Notes |
|---|---|---|
| Voice state | `src/lib/mode.ts` | `aloud` / `hushed` lives on `<html data-mode>`, so CSS themes the whole site without a React re-render. It is saved in `localStorage`, and changes go out as a `sotto:mode` event. |
| Boot script | `BOOT_SCRIPT` in `mode.ts` | Runs inline in `<head>` before first paint and sets the saved voice, so the theme never flashes. There is no loading screen: the home page's own entrance (the coin dropping in, the HUD cascading up) does that job. |
| Console | `src/components/console.tsx` | The home page: one fixed screen. Renders the readout, the feature-card carousel and the folio (side panel). The folio follows `location.hash` (`/#listen` opens it on Listen; Escape closes it and clears the hash). The current card and whether the folio is open are shared with the coin through `src/lib/stage.ts`. |
| Coin | `src/components/coin.tsx` | three.js is imported dynamically. A lathe-turned body with reeding on the edge and the engraving (drawn on a canvas) bump-mapped on both faces. Each frame it eases toward the shot named by `stage.shot`, or aside when `stage.folio` is set. Changing voice flips the coin and crossfades material and light. It drops in on load and settles with a wobble; drag (or the wheel) turns it, a tap tosses it, the key light circles and a glint crosses the face every few seconds. |
| Coin physics | `src/lib/coin-physics.ts` | A small rigid-body model of the coin (orientation, angular velocity, height under gravity). Drag turns it under the pointer; letting go keeps the spin; a restoring torque pulls the nearer face up with a precessing, underdamped wobble; tosses bounce on landing. Takes the three.js module as an argument so it never imports it statically. |
| Sections | `src/components/chambers.tsx` | The interactive folio sections: the voices split, the movements dial, the score ring, the compact exposure check and the questions. |
| Trace | `src/components/trace.tsx` | The exposure check's silent waveform. Idle it barely moves; loading, a sweep runs across; done, 64 bars spring into the wallet's shape (one spike per transaction, placed half by order and half by time; a floor raised by balance, holdings and contacts; grain seeded from the address). `loudness()` scores 0–1 and `dynamicFor()` names it ppp … ƒƒ. |
| Tools | `chambers.tsx` (exposure), `view-key-*.tsx` | Client components. The only network call they make goes to this site's own `/api`. |

Pages are statically prerendered (`/`, `/docs`, `/keys`, `/keys/open`). Only `/api/*` runs on demand.

## Backend

All routes are read-only `GET` handlers in `src/app/api/*/route.ts`. Each file starts with a comment documenting its request and response.

- **`/api/exposure`**
  1. Validates the address with a local base58 decoder (`src/lib/solana.ts`).
  2. Rate-limits to 8 checks a minute per IP (`src/server/rate-limit.ts`, in memory, per instance).
  3. Calls these in parallel: `getBalance`, `getTokenAccountsByOwner` (SPL Token and Token-2022), and `getSignaturesForAddress`.
  4. Fetches the five newest transactions with `getTransaction` (`jsonParsed`) to list counterparties.
  5. Token counts fail soft. Balance and history failures return `502`.
- **`/api/token`**: reads DexScreener's `tokens/v1/solana/<mint>` and picks the deepest pool. It is cached for 30 s with `next.revalidate`. It returns `prelaunch` while no mint is configured.
- **`/api/pulse`**: current slot (`getSlot`) and TPS (`getRecentPerformanceSamples`) for the home readout. One reading is cached in memory for 5 s and shared by every visitor; if the node fails, the last good reading is served.
- **`/api/health`**: liveness. It reports whether a private RPC and the mint are configured, but never their values.

`src/server/*` imports `server-only`, so RPC URLs and keys can never be bundled into client code.

## View keys

Implemented in `src/lib/viewkey.ts`:

1. Only the ticked fields are serialised. Unticked fields are absent, not hidden.
2. A random 256-bit key and a 96-bit IV are generated, and the record is encrypted with AES-GCM.
3. The link is `/keys/open#<base64url(iv‖ciphertext‖tag)>.<base64url(key)>`.
4. Fragments are never sent in HTTP requests, so the server never sees the key or the record. `Referrer-Policy: strict-origin` adds a second layer.
5. GCM authentication makes any edited link fail to open.

Limits: a link can't be revoked once shared, and anyone holding it can read what it reveals. Phase III moves this into the wallet, backed by Solana confidential transfers' auditor key.

## Security headers

They are set in `next.config.ts` for every route:

- A strict CSP: scripts from `'self'` only.
- `connect-src 'self'`, so the browser can only call this site's own API.
- Fonts from Fontshare only.
- `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: strict-origin`, and a locked-down `Permissions-Policy`.

## Deploying

Live at **https://sotto-site-chi.vercel.app** (Vercel project `sotto-site`). The GitHub repo is connected to Vercel: every push to `main` deploys to production automatically, and every pull request gets its own preview URL.

The site deploys with zero configuration. Set the environment variables from `.env.example` in the Vercel project settings. Once `$SOTTO` launches, set `NEXT_PUBLIC_SOTTO_MINT` and redeploy: the token section, the docs and `/api/token` all switch to live.
