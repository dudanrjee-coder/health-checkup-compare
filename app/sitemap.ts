import type { MetadataRoute } from "next";
import { articlePath, publishedArticleSlugs } from "@/lib/articles";
import { hospitals } from "@/lib/hospitals";
import { detailPath, isIndexable } from "@/lib/detailPages";
import { costPath, costSidos } from "@/lib/checkupPrices";
import { sidosWithHospitals } from "@/lib/regionStats";
import { sidoPath } from "@/lib/sidoSlugs";
import { SITE_URL } from "@/lib/site";
import { INTL_LOCALES } from "@/lib/intlLocales";

// 정적 빌드(Cloudflare)에서는 Next 15부터 이 값이 있어야 한다
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // 병원 상세 페이지. lastModified는 그 병원 정보를 마지막으로 확인한 날짜다
  // (빌드 시각을 넣으면 내용이 안 바뀌어도 매번 갱신된 것처럼 보인다).
  // 검진 정보가 전부 비어 noindex인 페이지는 넣지 않는다(기준은 isIndexable 하나).
  const detailPages: MetadataRoute.Sitemap = hospitals.filter(isIndexable).map((h) => ({
    url: `${SITE_URL}${detailPath(h.id)}`,
    lastModified: h.verifiedAt ? new Date(h.verifiedAt) : undefined,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    // 외국인용 다국어 페이지(README 77번)
    ...INTL_LOCALES.map((lang) => ({
      url: `${SITE_URL}/${lang}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${SITE_URL}/guide`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    // 검진 안내 목록과 발행된 글(글 목록은 lib/articles.ts)
    {
      url: `${SITE_URL}/checkup`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...publishedArticleSlugs().map((slug) => ({
      url: `${SITE_URL}${articlePath(slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    // 운영 안내(사이트 소개·개인정보처리방침·문의·광고 문의)
    ...["/about", "/privacy", "/contact", "/advertise"].map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
    // 병원 찾기: 전국 시·도 목록과 병원이 있는 시·도 페이지 전부
    {
      url: `${SITE_URL}/hospitals`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...sidosWithHospitals().map((sido) => ({
      url: `${SITE_URL}${sidoPath(sido)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    // 검진 비용: 전국 요약과 비교할 병원이 3곳 이상인 시·도(README 80번)
    {
      url: `${SITE_URL}/cost`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...costSidos().map((sido) => ({
      url: `${SITE_URL}${costPath(sido)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...detailPages,
  ];
}
