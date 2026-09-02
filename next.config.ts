import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["better-sqlite3"],
  experimental: {
    proxyClientMaxBodySize: "2048mb",
    serverActions: {
      bodySizeLimit: "2048mb",
    },
  },
  async redirects() {
    return [
      {
        source: "/v/:path*",
        destination: "/share/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
