/**
 * 구조화 데이터(JSON-LD). AI 답변 서비스와 검색엔진이 쪽의 뜻을 바로 알아보게 한다
 * (2026-12-16 사장님 결정, "AI가 인용하는 원본 자료 되기" 1번).
 *
 * 원칙
 * - **화면에 보이는 값만** 넣는다. 평점·후기·가격 범위처럼 화면에 없거나 형식이 다른 값은 넣지 않는다
 *   (구글 구조화 데이터 정책). 검진비용 문장은 길고 형식이 제각각이라 priceRange로 넣지 않는다.
 * - 병원 상세는 **색인 대상(isIndexable) 쪽에만** 넣는다. noindex 쪽은 넣지 않는다.
 * - 국가검진 지정은 화면의 정해진 문장(nationalStatement)을 description으로 그대로 쓴다.
 * - 주소·전화·좌표·홈페이지는 화면에 나오는 값과 같은 함수로 만든다(displayAddress, hospitalSiteUrl).
 */
import { articlePath } from "@/lib/articles";
import { detailPath } from "@/lib/detailPath";
import { displayAddress } from "@/lib/displayAddress";
import { sidoPath } from "@/lib/sidoSlugs";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import type { Hospital, Sido } from "@/types/hospital";

type Node = Record<string, unknown>;
export type JsonLdGraph = { "@context": "https://schema.org"; "@graph": Node[] };

const WEBSITE_ID = `${SITE_URL}/#website`;
const abs = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);
const graph = (nodes: Node[]): JsonLdGraph => ({ "@context": "https://schema.org", "@graph": nodes });

/** 화면의 위치 표시(HomeBreadcrumb)와 같은 순서. 링크가 없는 중간 단계(시군구 등)는 주소가 없어 뺀다. */
function breadcrumb(url: string, trail: { name: string; path?: string }[]): Node {
  const items = [{ name: "홈", path: "/" }, ...trail].filter((t, i, a) => t.path || i === a.length - 1);
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: items.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: t.path ? abs(t.path) : url,
    })),
  };
}

function webPage(url: string, name: string, extra: Node = {}): Node {
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    inLanguage: "ko-KR",
    isPartOf: { "@id": WEBSITE_ID },
    breadcrumb: { "@id": `${url}#breadcrumb` },
    ...extra,
  };
}

/** 첫 화면: 사이트 소개. 운영 주체는 개인이라 기관(Organization)으로 꾸미지 않는다. */
export function homeLd(): JsonLdGraph {
  return graph([
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "건강검진병원.com",
      alternateName: "전국 건강검진 예약 비교",
      url: `${SITE_URL}/`,
      inLanguage: "ko-KR",
      description: SITE_DESCRIPTION,
    },
  ]);
}

/** 병원 상세 쪽. siteUrl·national은 화면이 쓰는 값을 그대로 받는다. */
export function hospitalLd(h: Hospital, opts: { siteUrl?: string; national?: string }): JsonLdGraph {
  const url = abs(detailPath(h.id));
  const { sido, sigungu } = h.region;
  const hospital: Node = {
    "@type": "Hospital",
    "@id": `${url}#hospital`,
    name: h.name,
    address: {
      "@type": "PostalAddress",
      ...(h.address ? { streetAddress: displayAddress(h.address) } : {}),
      addressRegion: sido,
      ...(sigungu ? { addressLocality: sigungu } : {}),
      addressCountry: "KR",
    },
  };
  if (h.phone) hospital.telephone = h.phone;
  if (typeof h.lat === "number" && typeof h.lng === "number") {
    hospital.geo = { "@type": "GeoCoordinates", latitude: h.lat, longitude: h.lng };
  }
  // 화면의 "검진센터 홈페이지" 버튼 주소(병원 누리집 안 검진센터 쪽일 수 있어 sameAs가 아닌 url로 단다)
  if (opts.siteUrl) hospital.url = opts.siteUrl;
  if (opts.national) hospital.description = opts.national;
  return graph([
    webPage(url, h.name, {
      about: { "@id": `${url}#hospital` },
      mainEntity: { "@id": `${url}#hospital` },
      ...(h.verifiedAt ? { dateModified: h.verifiedAt } : {}),
    }),
    breadcrumb(url, [
      { name: sido, path: sidoPath(sido) },
      ...(sigungu ? [{ name: sigungu }] : []),
      { name: h.name },
    ]),
    hospital,
  ]);
}

/** 시·도 병원 목록 쪽: 목록에 보이는 병원을 순서대로. */
export function sidoListLd(
  sido: Sido,
  title: string,
  list: { id: string; name: string }[]
): JsonLdGraph {
  const url = abs(sidoPath(sido));
  return graph([
    webPage(url, title, { "@type": "CollectionPage", mainEntity: { "@id": `${url}#list` } }),
    breadcrumb(url, [{ name: "병원 찾기", path: "/hospitals" }, { name: sido }]),
    {
      "@type": "ItemList",
      "@id": `${url}#list`,
      name: `${sido} 건강검진 병원`,
      numberOfItems: list.length,
      itemListElement: list.map((h, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: h.name,
        url: abs(detailPath(h.id)),
      })),
    },
  ]);
}

/** 검진 안내 글. 날짜는 화면에 보이는 게시일·수정일(lib/articles.ts) 그대로. */
export function articleLd(a: {
  slug: string;
  title: string;
  crumb: string;
  description?: string;
  publishedAt?: string;
  updatedAt?: string;
}): JsonLdGraph {
  const url = abs(articlePath(a.slug));
  return graph([
    webPage(url, a.title, { mainEntity: { "@id": `${url}#article` } }),
    breadcrumb(url, [{ name: "검진 안내", path: "/checkup" }, { name: a.crumb }]),
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: a.title,
      ...(a.description ? { description: a.description } : {}),
      inLanguage: "ko-KR",
      ...(a.publishedAt ? { datePublished: a.publishedAt } : {}),
      ...(a.updatedAt ? { dateModified: a.updatedAt } : {}),
      // 화면의 "작성 건강검진병원.com 운영자"와 같은 표기
      author: { "@type": "Person", name: "건강검진병원.com 운영자", url: abs("/about") },
      mainEntityOfPage: { "@id": `${url}#webpage` },
      isPartOf: { "@id": WEBSITE_ID },
    },
  ]);
}

/** <script type="application/ld+json"> 안에 넣을 문자열. </script> 끊김을 막는다. */
export function jsonLdText(data: JsonLdGraph): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
