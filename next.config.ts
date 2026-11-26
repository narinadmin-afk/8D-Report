import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // mysql2 ต้องโหลดจาก node_modules ตอน runtime (ใช้เชื่อม TiDB Cloud จาก API routes)
  serverExternalPackages: ["mysql2"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
