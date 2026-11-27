# Architecture

Sotto's site is a single **Next.js 16** (App Router, TypeScript) app with no database. This file explains how the parts fit together. For the visual system, see [DESIGN.md](DESIGN.md).

```
 Browser                                   Server (Vercel functions)          Outside
 ───────────────────────────────────────   ──────────────────────────────     ───────────────
 Loader → sets voice, sessionStorage
 Header voice switch → <html data-mode>
 Coin (three.js, lazy)
 ListenCompact ──── GET /api/exposure ──▶  rate limit → rpc.ts ─────────────▶ Solana RPC
 TokenStats ─────── GET /api/token ─────▶  30s cache ───────────────────────▶ DexScreener
 ViewKeyComposer ── WebCrypto (local) ──✕  (never reaches the server)
 ViewKeyReader ──── reads location.hash ─✕
```

## Frontend

| Piece | File | Notes |
|---|---|---|
| Voice state | `src/lib/mode.ts` | `aloud` / `hushed` lives on `<html data-mode>`, so CSS themes the whole site without a React re-render. It is saved in `localStorage`, and changes go out as a `sotto:mode` event. |
| Boot script | `BOOT_SCRIPT` in `mode.ts` | Runs inline in `<head>` before first paint. It sets the saved voice, and hides the loader if this session has already entered. |
| Loader | `src/components/loader.tsx` | `count → gate → exit`. Plays once per session (`sessionStorage["sotto.entered"]`). It fires `sotto:entered` so the hero can start its entrance. |
| Coin vault | `src/components/coin-vault.tsx` | The home page. A sticky stage maps scroll to `--open` / `--iris` / `--rim` CSS variables and to the active chamber. It also renders the lettered rim (navigation) and the chambers. Its state is shared with the 3D coin through `src/lib/stage.ts`. |
| Coin | `src/components/coin.tsx` | three.js is imported dynamically. It uses a lathe-turned body with the logo bump-mapped on its faces. Each frame it reads `stage` to travel from the intro slot to the centre, grow to the DOM rim's exact size and dissolve. Changing voice flips the coin and crossfades the material, and rendering pauses off-screen. |
| Chambers | `src/components/chambers.tsx` | The interactive sections inside the coin: the voices split, the movements dial, the score ring, the compact exposure check and the questions. |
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
