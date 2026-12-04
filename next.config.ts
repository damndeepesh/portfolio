import type { NextConfig } from "next";

// https://deepeshgupta.dev/recalla and https://deepeshgupta.dev/vantage are static
// landing pages copied under public/ so they are served by any host (including
// the Cloudflare adapter) with or without a trailing slash.
const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/recalla", destination: "/recalla/index.html" },
      { source: "/vantage", destination: "/vantage/index.html" },
    ];
  },
};

export default nextConfig;
