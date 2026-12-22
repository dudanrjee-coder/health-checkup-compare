import { fileURLToPath } from "node:url";

/**
 * 배포할 곳. `DEPLOY_TARGET=cloudflare`면 정적 파일(`out/`)만 만든다(README 82번).
 * 방문자 수 API는 서버 기능이라 정적 빌드에 넣을 수 없어 확장자로 가른다 — Vercel은
 * `app/api/visit/route.js`, Cloudflare는 `.js`를 건너뛰고 `functions/api/visit.js`를 쓴다.
 * `.vercel.ts`처럼 점이 두 개인 확장자는 Next 15에서 Vercel 배포가 실패한다(README 83번).
 */
const forCloudflare = process.env.DEPLOY_TARGET === "cloudflare";

/**
 * 빌드한 날(한국 시간, YYYY-MM-DD). 배너 광고(lib/ads.ts)가 서버 HTML을 그릴 기준일이다.
 * 브라우저에서는 오늘 날짜로 한 번 더 거른다.
 */
const AD_BUILD_DAY = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_AD_BUILD_DAY: AD_BUILD_DAY },
  pageExtensions: forCloudflare ? ["tsx", "ts"] : ["tsx", "ts", "js"],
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
