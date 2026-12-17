import type { NextConfig } from "next";

// Who may show the app inside an iframe. The sandbox is embedded in the portfolio site on
// Vercel; the team app (real Airtable data) only allows itself. CSP frame-ancestors replaces
// X-Frame-Options, which is never sent.
const frameAncestors =
  process.env.DEMO_MODE?.trim().toLowerCase() === "sandbox" ? "'self' https://*.vercel.app" : "'self'";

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
