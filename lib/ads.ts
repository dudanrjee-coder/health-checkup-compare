import adsData from "@/data/ads.json";
import type { Sido } from "@/types/hospital";

/**
 * 기간제 배너 광고 설정(data/ads.json)을 읽는 곳. 광고를 넣고 빼는 일은 **코드가 아니라
 * data/ads.json만 고친다**(README 「배너 광고 넣는 법」).
 *
 * 날짜 처리 — 사이트는 정적 빌드라 화면이 빌드 때 한 번 만들어진다.
 *  1) 빌드 시점: next.config.mjs가 빌드한 날(한국 시간)을 NEXT_PUBLIC_AD_BUILD_DAY로
 *     박아 두고, 서버 HTML은 그날 기준으로 기간 안인 광고만 그린다.
 *  2) 화면(브라우저): 마운트 뒤 오늘(한국 시간)로 한 번 더 걸러, 다음 빌드 전에
 *     종료일이 지난 광고는 숨기고 시작일이 된 광고는 보인다.
 * 서버·브라우저 첫 렌더가 같은 값(빌드한 날)을 쓰므로 하이드레이션 불일치가 없다.
 */

export type AdSlotName = "home" | "region" | "guide";

export interface AdBanner {
  id: string;
  slot: AdSlotName;
  /** 지역 슬롯일 때 시·도 이름(사이트에서 쓰는 이름 그대로, 예: "서울특별시") */
  sido?: Sido | string;
  advertiser: string;
  type: "image" | "text";
  /** type이 image일 때 이미지 주소 */
  image?: string;
  title?: string;
  text?: string;
  url: string;
  /** "YYYY-MM-DD", 이날부터 보임(한국 시간) */
  start: string;
  /** "YYYY-MM-DD", 이날까지 보임(한국 시간) */
  end: string;
}

export interface AdProduct {
  slot: AdSlotName;
  name: string;
  place: string;
  /** 월 금액(원, 부가세 별도) */
  price: number;
  /** 한 화면(지역 슬롯은 시·도 하나)에 동시에 보이는 최대 개수 */
  maxSlots: number;
  limitLabel: string;
}

interface AdsFile {
  stats: { visitors: string };
  products: AdProduct[];
  banners: AdBanner[];
}

const data = adsData as AdsFile;

export const AD_STATS = data.stats;
export const AD_PRODUCTS: AdProduct[] = data.products;

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** 지금의 한국 날짜 "YYYY-MM-DD" */
export function kstToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** 빌드한 날(한국 시간). next.config.mjs가 넣는다. 없으면(테스트 등) 지금 */
export const AD_BUILD_DAY: string = process.env.NEXT_PUBLIC_AD_BUILD_DAY || kstToday();

function maxSlotsOf(slot: AdSlotName): number {
  return AD_PRODUCTS.find((p) => p.slot === slot)?.maxSlots ?? 1;
}

function isWellFormed(b: AdBanner): boolean {
  if (!b || !b.id || !b.url || !DAY_RE.test(b.start) || !DAY_RE.test(b.end)) return false;
  if (b.type === "image") return Boolean(b.image);
  if (b.type === "text") return Boolean(b.title || b.text);
  return false;
}

/** 해당 자리에 들어갈 후보(날짜는 아직 안 거름). 끝난 지 오래된 것은 브라우저로 보내지 않는다 */
export function slotCandidates(slot: AdSlotName, sido?: string): AdBanner[] {
  return data.banners.filter(
    (b) =>
      isWellFormed(b) &&
      b.slot === slot &&
      (slot !== "region" || b.sido === sido) &&
      b.end >= AD_BUILD_DAY
  );
}

/** day(YYYY-MM-DD) 기준으로 기간 안인 광고. 자리별 최대 개수까지만 */
export function activeOn(list: AdBanner[], day: string): AdBanner[] {
  const slot = list[0]?.slot;
  const active = list.filter((b) => b.start <= day && day <= b.end);
  return slot ? active.slice(0, maxSlotsOf(slot)) : active;
}

/** 월 금액 표기: 250000 → "월 25만 원" */
export function formatMonthlyPrice(won: number): string {
  return won % 10000 === 0
    ? `월 ${(won / 10000).toLocaleString("ko-KR")}만 원`
    : `월 ${won.toLocaleString("ko-KR")}원`;
}
