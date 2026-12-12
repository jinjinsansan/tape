import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import withPWAInit from "next-pwa";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const withPWA = withPWAInit({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development"
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@tape/ui", "@tape/supabase", "@tape/rag"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co"
      },
      {
        protocol: "https",
        hostname: "ozbajojjxylawffploch.supabase.co"
      },
      {
        protocol: "https",
        hostname: "oaidalleapiprodscus.blob.core.windows.net"
      }
    ]
  },
  async redirects() {
    // ミシェルのサイト版・有料プランは終了。LINEの無料相談の案内ページへ送る。
    const toMichelleLp = [
      "/michelle",
      "/michelle/chat",
      "/michelle/attraction",
      "/michelle/attraction/chat",
      "/michelle/subscribe",
      "/michelle/cancel"
    ].map((source) => ({ source, destination: "/michelle-lp", permanent: false }));
    return [
      ...toMichelleLp,
      // 非公開にした旧無料講座は、新しい無料講座へ
      { source: "/courses/psychiatry-cancel", destination: "/learn", permanent: false },
      { source: "/courses/psychiatry-cancel/:path*", destination: "/learn", permanent: false },
      // 旧LPは新しい着地ページへ
      { source: "/lp", destination: "/start", permanent: false }
    ];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Exclude native modules from webpack bundling (Next.js 14 syntax)
  experimental: {
    serverComponentsExternalPackages: ["sharp", "@napi-rs/canvas"]
  },
  webpack: (config) => {
    const lodashAliasMap = {
      "lodash/isEqual": "lodash.isequal",
      "lodash/isNil": "lodash.isnil",
      "lodash/isFunction": "lodash.isfunction",
      "lodash/range": "lodash.range"
    };
    config.resolve.alias = {
      ...(config.resolve.alias ?? {})
    };
    for (const [request, target] of Object.entries(lodashAliasMap)) {
      config.resolve.alias[request] = require.resolve(target);
    }
    return config;
  }
};

export default withPWA(nextConfig);
