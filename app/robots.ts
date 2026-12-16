import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// 정적 빌드(Cloudflare)에서는 Next 15부터 이 값이 있어야 한다
export const dynamic = "force-static";

/**
 * AI 봇 방침(2026-12-16 사장님 결정): 답변·검색용 봇은 열고, 학습 전용 봇만 막는다.
 * - 열어 둠: OAI-SearchBot·ChatGPT-User(ChatGPT 검색), Claude-SearchBot·Claude-User,
 *   PerplexityBot·Perplexity-User, Googlebot, Google-Extended(제미나이 학습과 답변 근거를
 *   한 규칙으로 묶어서, 막으면 제미나이 답변 인용도 빠지므로 연다)
 * - 막음(학습 전용): GPTBot, ClaudeBot, CCBot, Applebot-Extended, Bytespider, meta-externalagent
 * 어르신지원금 저장소(src/build.mjs)의 robots.txt와 같은 목록을 쓴다.
 */
const TRAINING_ONLY_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "CCBot",
  "Applebot-Extended",
  "Bytespider",
  "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: TRAINING_ONLY_BOTS, disallow: "/" },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
