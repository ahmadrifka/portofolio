import type { NextConfig } from "next";

// BUILD_TARGET=github-pages → static export for GitHub Pages (see scripts/build-pages.mjs).
const isPages = process.env.BUILD_TARGET === "github-pages";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  ...(isPages
    ? {
        output: "export",
        basePath: "/portofolio",
        trailingSlash: true,
        images: { unoptimized: true },
        env: { NEXT_PUBLIC_CHAT_ENABLED: "false" }, // chat needs a server; hide on Pages
      }
    : {}),
};

export default nextConfig;
