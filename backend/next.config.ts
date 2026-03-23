import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker (AWS ECS) デプロイ用: standalone モードで単一サーバーバイナリを生成
  output: "standalone",
  // ローカル開発時の CORS 設定（Expo web → Next.js API）
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, POST, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
        ],
      },
    ];
  },
};

export default nextConfig;
