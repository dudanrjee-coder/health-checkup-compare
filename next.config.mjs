import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config) {
    // 홈 화면이 받을 병원 목록에서 조사 기록(note)을 뺀다(README 81번).
    // `import cards from "@/data/hospitals.json?card"`처럼 쓴 곳에만 적용된다.
    config.module.rules.push({
      test: /[\\/]data[\\/]hospitals\.json$/,
      resourceQuery: /^\?(card|bounds)$/,
      type: "json",
      use: [
        fileURLToPath(new URL("./scripts/client-data-loader.cjs", import.meta.url)),
      ],
    });
    return config;
  },
};

export default nextConfig;
