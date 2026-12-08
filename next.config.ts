import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // Blog posts are Markdown files read from disk. Pages are pre-rendered at build time,
  // but the chat route reads them at runtime, so ship the folder with that function.
  outputFileTracingIncludes: {
    "/api/chat": ["./content/blog/**/*"],
    "/blog-md/[slug]": ["./content/blog/**/*"],
  },
  async rewrites() {
    // Raw Markdown of each post for AI agents: /blog/<slug>.md
    return [{ source: "/blog/:slug([a-z0-9-]+)\\.md", destination: "/blog-md/:slug" }];
  },
  async headers() {
    // The internal path behind the rewrite should never be indexed on its own.
    return [{ source: "/blog-md/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  async redirects() {
    // The old in-browser writing desk is gone; owner stats moved to /stats.
    return [{ source: "/blog/admin", destination: "/stats", permanent: true }];
  },
};

export default nextConfig;
