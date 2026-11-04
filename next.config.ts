import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The converter reads the doll, wigs and palette from assets/ at run time.
  outputFileTracingIncludes: { "/api/convert": ["./assets/**/*"] },
};

export default nextConfig;
