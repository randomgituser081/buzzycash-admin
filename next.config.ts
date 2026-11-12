import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server for the Docker image (Coolify).
  output: "standalone",
  // The API proxy forwards paths as typed, and some API routes end in "/".
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
