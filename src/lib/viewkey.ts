/**
 * View keys: selective disclosure without a server.
 *
 * A view key is a read-only link that reveals chosen details of one payment to one person
 * (an accountant, an auditor, the other party). How it works:
 *
 *   1. The owner fills in a payment record and ticks the fields to reveal.
 *   2. Only the ticked fields are serialised to JSON. Unticked fields are never encoded at all,
 *      so they cannot leak, even to someone who holds the key.
 *   3. The JSON is encrypted in the browser with AES-256-GCM (WebCrypto) under a fresh random key.
 *   4. The link is  /keys/open#<payload>.<key>  . Everything after "#" is a URL fragment, which
 *      browsers never send to any server. Sotto's servers never see the record or the key.
 *
 * Payload layout (base64url):  [12-byte IV][ciphertext + 16-byte GCM tag]
 * Key (base64url):             32 raw bytes
 *
 * GCM is authenticated: if anyone edits a single character of the link, decryption fails
 * instead of showing altered numbers.
 */

export const FIELDS = ["amount", "asset", "from", "to", "memo", "signature", "date"] as const;
export type Field = (typeof FIELDS)[number];

export const FIELD_LABELS: Record<Field, string> = {
  amount: "Amount",
  asset: "Asset",
  from: "From",
  to: "To",
  memo: "Memo",
  signature: "Transaction",
  date: "Date",
};

export type Disclosure = {
  /** Format version, so old links keep opening if the layout changes. */
  v: 1;
  /** Free-text label the owner gives the key, e.g. "For my accountant". */
  label: string;
  /** Only the revealed fields are present. */
  fields: Partial<Record<Field, string>>;
  /** ISO timestamp of when the key was made. */
  issued: string;
};

function toB64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(text: string): Uint8Array<ArrayBuffer> {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Encrypts a disclosure and returns the "#fragment" part of the view-key link. */
export async function seal(disclosure: Disclosure): Promise<string> {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
  const plain = new TextEncoder().encode(JSON.stringify(disclosure));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));

  const payload = new Uint8Array(iv.length + sealed.length);
  payload.set(iv);
  payload.set(sealed, iv.length);
  return `${toB64url(payload)}.${toB64url(raw)}`;
}

/** Reverses `seal`. Throws if the link is incomplete or has been tampered with. */
export async function open(fragment: string): Promise<Disclosure> {
  const [payloadText, keyText] = fragment.replace(/^#/, "").split(".");
  if (!payloadText || !keyText) throw new Error("This link is incomplete.");

  const payload = fromB64url(payloadText);
  const raw = fromB64url(keyText);
  if (raw.length !== 32 || payload.length < 12 + 16) throw new Error("This link is incomplete.");

  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: payload.slice(0, 12) }, key, payload.slice(12));
  } catch {
    throw new Error("This link was altered or copied wrong, so it cannot be opened.");
  }

  const parsed = JSON.parse(new TextDecoder().decode(plain)) as Disclosure;
  if (parsed.v !== 1) throw new Error("This view key was made by a newer version of Sotto.");
  return parsed;
}
