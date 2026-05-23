import type { NextConfig } from "next";

const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH?.trim() &&
  process.env.NEXT_PUBLIC_BASE_PATH.trim() !== ""
    ? process.env.NEXT_PUBLIC_BASE_PATH.trim()
    : undefined;

const nextConfig: NextConfig = {
  ...(basePath ? { 
    basePath,
    assetPrefix: basePath,  // Thêm dòng này
  } : {}),
  trailingSlash: false, // Thêm dòng này
};

export default nextConfig;