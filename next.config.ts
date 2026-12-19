import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optional override so a verification build can run beside a dev server without sharing .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
