import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com" }],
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
