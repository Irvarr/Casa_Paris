import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Private links carry their token in the address, so other sites
          // only ever learn the domain.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async rewrites() {
    return ["en", "es"].flatMap((lang) => {
      const prefix = lang === "en" ? "" : `/${lang}`;
      return {
        source: `${prefix}/guides/:slug([a-z0-9-]+).md`,
        destination: `/api/guides/${lang}/:slug`,
      };
    });
  },
};

export default nextConfig;
