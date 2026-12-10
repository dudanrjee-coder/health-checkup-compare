import { fileURLToPath } from "node:url";

/**
 * 배포할 곳. `DEPLOY_TARGET=cloudflare`면 정적 파일(`out/`)만 만든다(README 82번).
 * 방문자 수 API는 서버 기능이라 정적 빌드에 넣을 수 없어 파일 이름으로 가른다 —
 * Vercel은 `app/api/visit/route.vercel.ts`, Cloudflare는 `functions/api/visit.js`를 쓴다.
 */
const forCloudflare = process.env.DEPLOY_TARGET === "cloudflare";

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: forCloudflare ? ["tsx", "ts"] : ["vercel.ts", "tsx", "ts"],
  ...(forCloudflare ? { output: "export" } : {}),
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
