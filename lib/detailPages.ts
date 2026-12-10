import { sidoShort } from "@/lib/detailPath";
import { hospitals } from "@/lib/hospitals";
import { splitAccessInfo } from "@/lib/noteChips";
import { Hospital } from "@/types/hospital";

export { detailPath, sidoShort } from "@/lib/detailPath";

/**
 * 상세 페이지(`/hospital/[id]`)가 만들어져 있는 병원 id 목록.
 *
 * **이 배열이 유일한 기준이다.** `generateStaticParams`(어떤 경로를 미리 만들지),
 * 카드의 상세 페이지 링크(어떤 카드에 링크를 붙일지), `app/sitemap.ts`(어떤 주소를
 * 색인에 올릴지)가 같은 값을 봐야 링크는 있는데 404가 나거나, 페이지는 있는데
 * 들어갈 길이 없는 상태를 막을 수 있다.
 *
 * 처음에는 시험용으로 가천대학교 길병원 한 곳만 있었고, 지금은 hospitals.json의
 * 전체 병원이다. id는 공개 URL이 되므로 한 번 공개한 뒤에는 바꾸지 않는다.
 */
export const DETAIL_PAGE_IDS: readonly string[] = hospitals.map((h) => h.id);

const DETAIL_PAGE_ID_SET: ReadonlySet<string> = new Set(DETAIL_PAGE_IDS);

/** 이 병원에 상세 페이지가 있는지. 카드가 링크를 붙일지 정할 때 쓴다. */
export function hasDetailPage(id: string): boolean {
  return DETAIL_PAGE_ID_SET.has(id);
}

/**
 * 상세 페이지를 검색엔진 색인 대상으로 둘지. **페이지 메타(robots)와 sitemap이
 * 이 함수 하나만 본다.**
 *
 * 기준(2026-10-01 강화): 상세 페이지 "검진 정보" 표 6항목(검진비용·결과통보·
 * 소요시간·식사제공·주차·교통) 중
 *  - **검진비용 또는 결과통보가 있거나**(검진 고유 정보라 하나만으로도 가치가 있다),
 *  - **6항목 중 2개 이상**이 채워져 있으면 색인한다.
 * 그 밖의 페이지(전부 비었거나 주차·교통 같은 일반 정보 하나뿐)는 내용이 빈약해
 * noindex(follow는 허용)로 두고 sitemap에서 뺀다. 페이지 자체·홈 카드 링크·
 * 데이터는 그대로다. 예전 기준은 "1개 이상"이었는데, 네이버의 "주차 가능" 한 줄
 * 만으로 색인되는 페이지가 생겨 강화했다.
 *
 * 데이터에서 매번 계산하므로 조사로 값이 채워지면 자동으로 색인 대상이 된다.
 * 소요시간은 examDuration 필드를 본다(2026-10-01 추가).
 * 주차·교통은 표와 같은 splitAccessInfo로 나눈 결과를 본다.
 */
export function isIndexable(hospital: Hospital): boolean {
  const filled = (v?: string) => Boolean(v && v.trim());
  const { parking, transit } = splitAccessInfo(hospital.accessInfo);
  if (filled(hospital.priceRange) || filled(hospital.resultNotice)) return true;
  const count = [
    hospital.examDuration,
    hospital.mealProvided,
    parking,
    transit,
  ].filter(filled).length;
  return count >= 2;
}

/** 제목용 지역 표기. 예: "인천 남동구". 시군구가 없으면 시·도 약칭만. */
export function regionLabel(hospital: Hospital): string {
  const short = sidoShort(hospital.region.sido);
  const sigungu = hospital.region.sigungu?.trim();
  return sigungu ? `${short} ${sigungu}` : short;
}

/**
 * 상세 페이지 title. 지역을 넣는 이유는 이름이 같은 병원(예: 서울여성병원이
 * 김포·부천에 각각 있다)의 제목이 서로 달라지게 하기 위해서다.
 */
export function detailTitle(hospital: Hospital): string {
  return `${hospital.name} 건강검진 정보 (${regionLabel(hospital)}) | 전국 건강검진 병원`;
}
