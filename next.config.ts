import type { NextConfig } from "next";

// Who may show the app inside an iframe. The sandbox is embedded in the portfolio site on
// Vercel, and in its local dev server (localhost, any port); the team app (real Airtable data)
// only allows itself. CSP frame-ancestors replaces X-Frame-Options, which is never sent.
const frameAncestors =
  process.env.DEMO_MODE?.trim().toLowerCase() === "sandbox"
    ? "'self' https://*.vercel.app http://localhost:* http://127.0.0.1:*"
    : "'self'";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "Content-Security-Policy", value: `frame-ancestors ${frameAncestors}` }],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
