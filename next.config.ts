import type { NextConfig } from "next";

// STATIC_EXPORT=1 genera un prototipo estático (sin servidor ni cobro), ver scripts/export-demo.sh.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = staticExport
  ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
  : { cacheComponents: true, partialPrefetching: true };

export default nextConfig;
