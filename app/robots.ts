import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// 정적 빌드(Cloudflare)에서는 Next 15부터 이 값이 있어야 한다
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
