import { cardHospitals } from "@/lib/cardHospitals";
import type { CardHospital } from "@/lib/clientData";
import { Sido, SIDO_LIST, Tier, TIER_LIST } from "@/types/hospital";

/**
 * 홈 화면의 검색·필터·집계. 브라우저에서 돌기 때문에 원본(`lib/hospitals.ts`)이 아니라
 * 화면용 목록(`lib/cardHospitals.ts`)을 쓴다. 병원 수와 순서는 hospitals.json과 같다.
 */

export function getSidosWithData(): Set<Sido> {
  return new Set(cardHospitals.map((h) => h.region.sido));
}

/** "국가검진 지정만" 토글. 미확인(값 없음)은 지정으로 치지 않는다 */
function isNational(h: CardHospital): boolean {
  return h.nationalScreeningDesignated === true;
}

/** 지역·국가검진 조건으로 좁힌 목록. 등급 버튼의 활성 여부와 개수가 같은 범위를 보게 한다 */
function scopeOf(sido: Sido | null, nationalOnly: boolean): CardHospital[] {
  return cardHospitals.filter(
    (h) => (!sido || h.region.sido === sido) && (!nationalOnly || isNational(h))
  );
}

export function getTiersWithData(sido: Sido | null, nationalOnly = false): Set<Tier> {
  return new Set(scopeOf(sido, nationalOnly).map((h) => h.tier));
}

/**
 * 등급 필터 버튼 옆에 붙일 실제 개수. 하드코딩 없이 매번 hospitals.json에서
 * 계산한다. sido와 국가검진 조건으로 좁혀서 센다(tiersWithData와 같은 범위).
 */
export function getTierCounts(
  sido: Sido | null,
  nationalOnly = false
): Record<Tier, number> {
  const counts = Object.fromEntries(TIER_LIST.map((t) => [t, 0])) as Record<
    Tier,
    number
  >;
  for (const h of scopeOf(sido, nationalOnly)) counts[h.tier] += 1;
  return counts;
}

/** 헤더 통계 배지용 집계. 하드코딩 없이 매번 hospitals.json에서 계산한다 */
export function getHeaderStats() {
  return {
    totalHospitals: cardHospitals.length,
    sidoCount: new Set(cardHospitals.map((h) => h.region.sido)).size,
    nationalDesignatedCount: cardHospitals.filter(isNational).length,
  };
}

/** 한 글자만으로 지역이 단정되는 것을 막는다("구" → 대구광역시 같은 오작동 방지) */
const MIN_SIDO_MATCH_LENGTH = 2;

/**
 * 검색어가 시/도 이름 하나로만 좁혀지면 그 시/도를 돌려준다.
 * - "부산" → 부산광역시 (부산광역시만 "부산"을 포함)
 * - "충청남도" → 충청남도 (완전히 같아도 유일 매칭이므로 여기서 함께 잡힌다)
 * - "경상" → null (경상북도·경상남도 둘 다 해당하므로 단정할 수 없음)
 * - "부산광역시 서구" → null. 검색어가 시/도 이름보다 구체적이면 그대로 검색을 유지한다.
 *
 * **지역 판정에 쓰는 유일한 함수이고, 엔터(onSubmit)에서만 호출된다**(43번 항목).
 * 예전에는 타이핑 중 자동 전환용으로 정확 일치만 보는 findExactSidoMatch가
 * 따로 있었는데, 자동 전환 자체를 없애면서 이 함수 하나로 합쳤다.
 */
export function findUniqueSidoMatch(query: string): Sido | null {
  const q = query.trim();
  if (q.length < MIN_SIDO_MATCH_LENGTH) return null;

  const matched = SIDO_LIST.filter((sido) => sido.includes(q));
  return matched.length === 1 ? matched[0] : null;
}

/** 검색 대상: 병원명, "시/도 시군구" 지역 텍스트, 그리고 있으면 상세주소 */
function matchesQuery(hospital: CardHospital, query: string): boolean {
  const name = hospital.name.toLowerCase();
  const region =
    `${hospital.region.sido} ${hospital.region.sigungu}`.toLowerCase();
  const address = hospital.address?.toLowerCase() ?? "";
  return (
    name.includes(query) ||
    region.includes(query) ||
    (address !== "" && address.includes(query))
  );
}

/** 병원명이 한글 완성형(가~힣, U+AC00~U+D7A3)으로 시작하는지 */
function startsWithHangul(name: string): boolean {
  const code = name.codePointAt(0) ?? 0;
  return code >= 0xac00 && code <= 0xd7a3;
}

/**
 * 가나다순 정렬. "(의)인석의료재단 보람병원", "365병원"처럼 괄호·숫자로
 * 시작하는 병원명은 문자열 비교상 한글보다 앞쪽에 뒤섞여 나와 가나다순처럼
 * 보이지 않는다. 한글로 시작하는 병원을 먼저 가나다순으로 두고, 그 외
 * (괄호·숫자·영문 등으로 시작하는) 병원은 뒤로 몰아 목록 맨 아래에 붙인다.
 */
function sortByNameKoreanFirst(list: CardHospital[]): CardHospital[] {
  const hangul: CardHospital[] = [];
  const rest: CardHospital[] = [];
  for (const h of list) {
    (startsWithHangul(h.name) ? hangul : rest).push(h);
  }
  const byName = (a: CardHospital, b: CardHospital) => a.name.localeCompare(b.name, "ko");
  return [...hangul.sort(byName), ...rest.sort(byName)];
}

/** 목록 정렬 기준. "name"은 병원명 가나다순, "recommended"는 등급 우선순위 */
export type SortOption = "name" | "recommended";

/**
 * sido가 null이면 지역 제한 없이(= 전국) 등급 필터만 적용한다.
 * 검색어가 있으면 지역 선택은 무시하고 전국에서 찾는다. 등급 필터는 함께 적용된다.
 *
 * 등급 필터는 단일 선택이다(라디오 버튼처럼) — tier가 null이면 "전체"다.
 * nationalOnly면 국가검진 지정기관만 남긴다. 지역·검색·등급과 모두 함께 적용된다.
 */
export function filterHospitals(
  sido: Sido | null,
  tier: Tier | null,
  query = "",
  sortBy: SortOption = "name",
  nationalOnly = false
): CardHospital[] {
  const q = query.trim().toLowerCase();

  const filtered = cardHospitals.filter((h) => {
    if (tier && h.tier !== tier) return false;
    if (nationalOnly && !isNational(h)) return false;
    if (q) return matchesQuery(h, q);
    return !sido || h.region.sido === sido;
  });

  if (sortBy === "name") {
    return sortByNameKoreanFirst(filtered);
  }

  /**
   * 등급 우선순위(TIER_LIST 순서: 상급종합병원 → 종합병원 → 병원 → 의료원)로
   * 정렬한다. Array.sort는 안정 정렬이라 같은 등급 안에서는 원래 순서가
   * 유지된다(카드 번호 배지도 이 순서를 그대로 따라간다).
   */
  return [...filtered].sort(
    (a, b) => TIER_LIST.indexOf(a.tier) - TIER_LIST.indexOf(b.tier)
  );
}
