import rawPrices from "@/data/checkup-prices.json";
import { hospitals } from "@/lib/hospitals";
import { SIDO_SLUG } from "@/lib/sidoSlugs";
import { Hospital, Sido, SIDO_LIST, Tier, TIER_LIST } from "@/types/hospital";

/**
 * 검진 비용 비교(/cost) 페이지의 데이터와 집계 (README 80번).
 *
 * 금액의 원본은 `hospitals.json`의 `priceRange`(자유 문장)이고, 사람이 한 곳씩 읽어
 * 기본 종합검진 금액만 옮겨 적은 것이 `data/checkup-prices.json`이다. 화면에 나오는
 * 숫자는 전부 그 파일에서 매번 계산한다. 여기에 금액을 하드코딩하지 않는다.
 *
 * **범위 금액("74~87만원")은 낮은 쪽으로 세고 정렬한다.** 가운데 값을 만들어 쓰면
 * 병원이 적지 않은 숫자가 되기 때문이다. 화면에는 범위를 그대로 보여 준다.
 */

/** 원 단위. 금액이 하나면 min과 max가 같다 */
export interface Won {
  min: number;
  max: number;
}

export interface PricePackage {
  /** 병원이 쓰는 패키지 이름. 이름 없이 금액만 있으면 null */
  name: string | null;
  male: Won | null;
  female: Won | null;
  /** priceRange에서 그대로 옮긴 근거 구절 */
  quote: string;
}

/** 제외 이유의 갈래 */
export type ReasonCode =
  | "notPublished"
  | "noBasic"
  | "publicOnly"
  | "partial"
  | "special"
  | "ambiguous"
  | "event"
  | "outdated";

interface Included {
  id: string;
  included: true;
  sourceHash: string;
  basic: PricePackage;
  top: PricePackage | null;
  /** 금액을 읽을 때 같이 봐야 할 말. priceRange 원문 그대로 */
  caveats: string[];
  /** 수면내시경을 따로 더하는 금액을 병원이 적어 둔 경우 */
  sedation?: Won & { quote: string };
}

interface Excluded {
  id: string;
  included: false;
  sourceHash: string;
  reasonCode: ReasonCode;
  reason: string;
}

type PriceEntry = Included | Excluded;

const ENTRIES = rawPrices as unknown as PriceEntry[];
const BY_ID = new Map(ENTRIES.map((e) => [e.id, e]));

/** 통계를 내는 최소 병원 수. 이보다 적으면 중앙값도 지역 페이지도 만들지 않는다 */
export const MIN_SAMPLE = 3;

export interface PricedHospital {
  hospital: Hospital;
  price: Included;
}

const PRICED: PricedHospital[] = hospitals.flatMap((hospital) => {
  const price = BY_ID.get(hospital.id);
  return price?.included ? [{ hospital, price }] : [];
});

export function pricedHospitals(sido?: Sido): PricedHospital[] {
  return sido ? PRICED.filter((p) => p.hospital.region.sido === sido) : PRICED;
}

/** 금액은 있지만 기본 종합검진끼리 나란히 놓기 어려운 이유들 */
const SHOWN_REASONS: ReadonlySet<ReasonCode> = new Set<ReasonCode>([
  "noBasic",
  "partial",
  "special",
  "ambiguous",
  "event",
  "outdated",
]);

/** 이 지역에서 금액은 적혀 있지만 비교표에 넣지 않은 병원 */
export function unlistedHospitals(sido: Sido): { hospital: Hospital; reason: string }[] {
  return hospitals
    .filter((h) => h.region.sido === sido)
    .flatMap((hospital) => {
      const e = BY_ID.get(hospital.id);
      return e && !e.included && SHOWN_REASONS.has(e.reasonCode)
        ? [{ hospital, reason: e.reason }]
        : [];
    })
    .sort((a, b) => a.hospital.name.localeCompare(b.hospital.name, "ko"));
}

/** 비용 페이지가 있는 시·도(비교 가능한 병원이 3곳 이상). 순서는 SIDO_LIST */
export function costSidos(): Sido[] {
  return SIDO_LIST.filter((s) => pricedHospitals(s).length >= MIN_SAMPLE);
}

export function hasCostPage(sido: Sido): boolean {
  return pricedHospitals(sido).length >= MIN_SAMPLE;
}

export function costPath(sido: Sido): string {
  return `/cost/${SIDO_SLUG[sido]}`;
}

/** 이 병원이 지역 비용 페이지에 나오는지. 상세 페이지가 링크를 걸지 정할 때 쓴다 */
export function isOnCostPage(hospital: Hospital): boolean {
  if (!hasCostPage(hospital.region.sido)) return false;
  const e = BY_ID.get(hospital.id);
  return Boolean(e && (e.included || SHOWN_REASONS.has(e.reasonCode)));
}

// ── 집계 ────────────────────────────────────────────────

export type Sex = "male" | "female";

export interface Stat {
  n: number;
  median: number;
  low: number;
  high: number;
}

export function medianOf(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** 기본 패키지 통계. 3곳 미만이면 null */
export function basicStat(list: PricedHospital[], sex: Sex): Stat | null {
  const xs = list.flatMap((p) => {
    const won = p.price.basic[sex];
    return won ? [won.min] : [];
  });
  if (xs.length < MIN_SAMPLE) return null;
  return { n: xs.length, median: medianOf(xs), low: Math.min(...xs), high: Math.max(...xs) };
}

export interface GroupStat {
  label: string;
  n: number;
  male: Stat;
  female: Stat;
}

function groupStat(label: string, list: PricedHospital[]): GroupStat[] {
  const male = basicStat(list, "male");
  const female = basicStat(list, "female");
  return male && female ? [{ label, n: list.length, male, female }] : [];
}

/** 등급별 통계(3곳 이상인 등급만) */
export function statsByTier(list: PricedHospital[]): (GroupStat & { tier: Tier })[] {
  return TIER_LIST.flatMap((tier) =>
    groupStat(tier, list.filter((p) => p.hospital.tier === tier)).map((g) => ({ ...g, tier }))
  );
}

/** 시·군·구별 통계(3곳 이상인 곳만, 병원 많은 순) */
export function statsByDistrict(list: PricedHospital[]): GroupStat[] {
  const names = [...new Set(list.map((p) => p.hospital.region.sigungu).filter(Boolean))];
  return names
    .flatMap((name) => groupStat(name, list.filter((p) => p.hospital.region.sigungu === name)))
    .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "ko"));
}

/** 가격 안내에 수면(진정) 비용을 따로 받는다고 적은 병원 */
export function sedationExtra(list: PricedHospital[]): PricedHospital[] {
  return list.filter(
    (p) =>
      p.price.sedation ||
      p.price.caveats.some((c) => /(수면|진정)[^,]*(별도|추가)/.test(c) && !/수면비 포함/.test(c))
  );
}

/** 가격 안내에 조직검사 비용이 따로라고 적은 병원 */
export function biopsyExtra(list: PricedHospital[]): PricedHospital[] {
  return list.filter((p) =>
    p.price.caveats.some((c) => c.includes("조직검사") && /별도|추가/.test(c))
  );
}

/** 병원이 금액으로 적어 둔 수면내시경 추가 비용의 범위 */
export function sedationRange(list: PricedHospital[]): { n: number; low: number; high: number } | null {
  const xs = list.flatMap((p) => (p.price.sedation ? [p.price.sedation] : []));
  if (xs.length < MIN_SAMPLE) return null;
  return {
    n: xs.length,
    low: Math.min(...xs.map((x) => x.min)),
    high: Math.max(...xs.map((x) => x.max)),
  };
}

/** 이 목록의 병원 정보를 확인한 날짜의 처음과 끝 (YYYY-MM-DD) */
export function verifiedSpan(list: PricedHospital[]): { from: string; to: string } {
  const days = list.map((p) => p.hospital.verifiedAt).sort();
  return { from: days[0], to: days[days.length - 1] };
}

/** 제목에 붙일 연도. 확인일이 모두 같은 해일 때만 준다 */
export function verifiedYear(list: PricedHospital[]): string | null {
  const years = new Set(list.map((p) => p.hospital.verifiedAt.slice(0, 4)));
  return years.size === 1 ? [...years][0] : null;
}
