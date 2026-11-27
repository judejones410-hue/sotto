<div align="center">

# *Sotto*

**Pay sotto voce.** A self-custody Solana wallet with two voices.

`ƒ Aloud` — public, like any wallet &nbsp;·&nbsp; `pp Hushed` — off the record

[Website](https://sotto-site-chi.vercel.app) · [Docs](https://sotto-site-chi.vercel.app/docs) · [View keys](https://sotto-site-chi.vercel.app/keys) · `$SOTTO` on pump.fun

</div>

---

## What it is

Most wallets speak in one voice. Every amount, every counterparty and every habit is written to a public ledger, forever. Sotto adds a second voice, chosen per transfer:

| | ƒ Aloud | pp Hushed *(planned)* |
|---|---|---|
| Amount | Public | Encrypted on-chain |
| Sender / recipient | Public | Not linked publicly |
| Proof of payment | Signature | On-chain proof + optional view key |
| Settlement | Solana | Solana |
| Custody | Your device | Your device |

**View keys** let you show chosen details of a payment to one person, such as an accountant, without exposing anything else.

## What works today

| Piece | Status | Code |
|---|---|---|
| View keys: seal and open, AES-256-GCM in the browser | ✅ live | `src/lib/viewkey.ts`, `src/app/keys` |
| Exposure check: what the chain says about any address | ✅ live | `src/app/api/exposure` |
| `$SOTTO` live market figures | ✅ live after launch | `src/app/api/token` |
| Wallet beta (Aloud) | ⏭ next | — |
| Hushed transfers | 🗓 planned, after independent review | — |

## Run it

Requires Node 20+.

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
```

| Script | Does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript check only |

### Environment

All optional. See [`.env.example`](.env.example).

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SOTTO_MINT` | `$SOTTO` mint. While empty, the site shows *announced at launch*. |
| `SOLANA_RPC_URL` | Private RPC for the exposure check (default: public mainnet, rate limited). |
| `NEXT_PUBLIC_X_URL` | X / Twitter link. |
| `NEXT_PUBLIC_GITHUB_URL` | Repository link. |

## Project layout

```
src/
  app/
    layout.tsx          fonts, boot script, header
    page.tsx            home: one-screen console over the coin, sections in the folio
    docs/page.tsx       user + developer docs (themed like the site)
    keys/               /keys (seal) and /keys/open (read) view keys
    api/
      exposure/         GET  public chain data for an address
      token/            GET  $SOTTO price / market cap via DexScreener
      pulse/            GET  live slot + TPS for the home readout
      health/           GET  liveness probe
    globals.css         the whole theme: both voices, type, controls
    not-found.tsx       404 "tacet"
    icon.png, apple-icon.png, opengraph-image.png   the logo as favicon and share card
  components/           coin (three.js), console + folio, logo, tools …
  lib/                  brand, voices, coin physics, view-key crypto, Solana helpers
public/brand/           logo and token images (silver and graphite)
  server/               RPC client + rate limiter (server only)
docs/
  ARCHITECTURE.md       how the pieces fit, data flow, security model
  DESIGN.md             type, colour, controls, motion: the design system
```

## Further reading

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): the frontend, backend, data flow and security model.
- [`docs/DESIGN.md`](docs/DESIGN.md): the design system. Read it before adding UI.
- [Website docs](https://sotto-site-chi.vercel.app/docs): the user-facing documentation and API reference.

## Security

Nothing on the site connects a wallet or asks for a signature. Sotto will never ask for a recovery phrase. Please report vulnerabilities through a private GitHub security advisory, not a public issue.

## Disclaimer

Sotto is in development. Hushed transfers and in-wallet view keys are planned, not live. `$SOTTO` is a memecoin with no promise of value, profit or utility, and is not equity or a security. Nothing here is financial advice.
