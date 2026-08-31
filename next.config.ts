import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["better-sqlite3"],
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
