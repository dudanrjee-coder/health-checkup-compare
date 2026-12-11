import { hospitals } from "@/lib/hospitals";
import { Hospital, Sido, SIDO_LIST, Tier, TIER_LIST } from "@/types/hospital";

/**
 * 병원 찾기(/hospitals) 페이지들이 쓰는 지역 집계. **숫자는 전부 hospitals.json에서
 * 매번 계산한다** — 시·도 목록도 하드코딩하지 않고 데이터에 실제로 있는 값만 쓴다.
 */

export function countByTier(list: Hospital[]): Record<Tier, number> {
  const counts = Object.fromEntries(TIER_LIST.map((t) => [t, 0])) as Record<Tier, number>;
  for (const h of list) counts[h.tier] += 1;
  return counts;
}

export function countDesignated(list: Hospital[]): number {
  return list.filter((h) => h.nationalScreeningDesignated === true).length;
}

/** 병원이 1곳 이상 있는 시·도. 순서는 SIDO_LIST(드롭다운과 같은 순서)를 따른다. */
export function sidosWithHospitals(): Sido[] {
  const present = new Set(hospitals.map((h) => h.region.sido));
  return SIDO_LIST.filter((s) => present.has(s));
}

export function hospitalsInSido(sido: Sido): Hospital[] {
  return hospitals.filter((h) => h.region.sido === sido);
}

/** 등급 우선(상급종합 → 종합 → 병원 → 의료원), 같은 등급은 가나다순 */
function byTierThenName(a: Hospital, b: Hospital): number {
  const t = TIER_LIST.indexOf(a.tier) - TIER_LIST.indexOf(b.tier);
  return t !== 0 ? t : a.name.localeCompare(b.name, "ko");
}

export interface District {
  sigungu: string;
  hospitals: Hospital[];
}

/**
 * 같은 시가 "청주시"와 "청주시 서원구"처럼 시 묶음과 구 묶음으로 갈라져 있는 두 곳.
 * `region.sigungu`에 구가 빠진 병원이 섞여 있어서다(data/는 고치지 않고 목록에서만 맞춘다).
 *
 * - 이 두 시만 구로 묶는다. 다른 시는 주소에 구가 일부만 적혀 있어(화성시 등) 주소로
 *   구를 뽑으면 오히려 잘못 갈라지므로 손대지 않는다.
 * - `region.sigungu`에 이미 구가 있으면 그대로 쓴다(주소에 구가 없는 부천 원미구 병원들).
 * - 시 이름만 있으면 주소의 "청주시 ○○구"/"부천시 ○○구"에서 구를 읽는다.
 */
const SPLIT_CITIES = ["청주시", "부천시"] as const;

/** 주소에도 구가 없어 동으로 정한 병원. 부천시는 2024-01 구를 되살렸고 중동은 원미구다. */
const GU_BY_ID: Record<string, string> = {
  "gyeonggi-schmc-bucheon": "부천시 원미구", // 순천향대학교 부천병원, 조마루로 170 (중동)
};

function districtKey(h: Hospital): string {
  // 시·군·구가 비어 있는 병원(현재 0곳)도 목록에서 사라지지 않게 따로 묶는다.
  const sigungu = h.region.sigungu?.trim() || "기타";
  const city = SPLIT_CITIES.find((c) => sigungu === c);
  if (!city) return sigungu;
  if (GU_BY_ID[h.id]) return GU_BY_ID[h.id];
  const m = h.address?.match(new RegExp(`${city}\\s*([가-힣]+구)(?![가-힣])`));
  return m ? `${city} ${m[1]}` : sigungu;
}

/** 시·도 안의 시·군·구별 묶음. 병원 많은 순, 같으면 이름순.
 *  병원이 0곳인 시·군·구는 데이터에 나타나지 않으므로 자연히 빠진다.
 *  청주시·부천시는 구로 묶는다(`districtKey`). 병원 상세 페이지는 `region.sigungu` 그대로다. */
export function districtsOf(sido: Sido): District[] {
  const groups = new Map<string, Hospital[]>();
  for (const h of hospitalsInSido(sido)) {
    const key = districtKey(h);
    const arr = groups.get(key) ?? [];
    arr.push(h);
    groups.set(key, arr);
  }
  return [...groups.entries()]
    .map(([sigungu, list]) => ({ sigungu, hospitals: list.sort(byTierThenName) }))
    .sort(
      (a, b) =>
        b.hospitals.length - a.hospitals.length ||
        a.sigungu.localeCompare(b.sigungu, "ko")
    );
}
