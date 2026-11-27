import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy.
// - Scripts: only this origin. 'unsafe-inline' covers Next's inline bootstrap and the mode boot
//   script in layout.tsx; 'unsafe-eval' is dev-only for React's debugging tools.
// - Styles/fonts: this origin plus Fontshare, which serves the Boska display face.
// - connect-src is 'self' only: the browser never talks to Solana RPC or DexScreener directly,
//   every outside call goes through our own /api routes (see src/app/api).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://api.fontshare.com",
  "font-src 'self' https://cdn.fontshare.com",
  "img-src 'self' data: blob:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  // View-key links carry their decryption key in the #fragment. Browsers never send fragments in
  // the Referer header, but we still trim referrers to the origin as a second layer.
  { key: "Referrer-Policy", value: "strict-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
