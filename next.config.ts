import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 与 Hugo 站点 URL 保持一致（/posts/<slug>/ 带尾部斜杠）
  trailingSlash: true,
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
