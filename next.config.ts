import type { NextConfig } from "next";

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: { localPatterns: [{ pathname: "/posters/**", search: "" }, { pathname: "/logo*.svg" }] },
  // Posters are up to 2 MB, sent through a server action.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  headers: async () => [{ source: "/:path*", headers }],
  redirects: async () => [
    { source: "/ai-agent", destination: "/chat", permanent: true },
    { source: "/contact", destination: "/about", permanent: true },
    { source: "/halls", destination: "/about", permanent: true },
  ],
};

export default config;
