import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Di kiri bawah ada kotak chat, jadi tombol Next.js dipindah ke kanan.
  devIndicators: { position: "bottom-right" },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
