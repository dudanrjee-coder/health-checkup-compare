import { type Chip, deriveChips, splitAccessInfo } from "@/lib/noteChips";
import { publicCell } from "@/lib/displayMemo";
import { hospitalSiteUrl } from "@/lib/hospitalLink";
import type { Hospital } from "@/types/hospital";

/**
 * 브라우저로 보낼 값을 원본에서 **미리 계산하는** 함수들. 빌드할 때
 * `scripts/client-data-loader.cjs`가 부른다(README 81번).
 *
 * 카드가 `note`에서 얻던 것은 칩(온라인 예약 갈래·검진센터 위치)뿐이라, 칩을 여기서
 * 만들어 두면 `note`를 보낼 이유가 없다. 규칙은 `lib/noteChips.ts`·`lib/displayMemo.ts`·
 * `lib/hospitalLink.ts` 그대로이고 여기서 새로 정하는 것은 없다.
 *
 * **클라이언트 컴포넌트는 이 파일에서 타입만 가져온다**(`import type`).
 */

/** 홈 카드·지도·검색이 쓰는 값만 담은 병원 */
export interface CardHospital
  extends Pick<
    Hospital,
    | "id"
    | "name"
    | "region"
    | "tier"
    | "phone"
    | "address"
    | "nationalScreeningDesignated"
    | "lat"
    | "lng"
  > {
  chips: Chip[];
  /** 병원 홈페이지. 근거 주소가 병원 것이 아니면 키가 없다 */
  siteUrl?: string;
  /** 아래는 메모를 걸러 낸 표시용 글. 값이 없으면 키가 없다 */
  price?: string;
  result?: string;
  meal?: string;
  parking?: string;
  transit?: string;
}

/** `address`는 원문이다 — 검색이 괄호 안 동 이름까지 찾고, 화면은 displayAddress로 다듬는다 */
export function toCardHospital(h: Hospital): CardHospital {
  const { parking, transit } = splitAccessInfo(publicCell(h, "accessInfo"));
  return {
    id: h.id,
    name: h.name,
    region: h.region,
    tier: h.tier,
    phone: h.phone,
    address: h.address,
    siteUrl: hospitalSiteUrl(h),
    nationalScreeningDesignated: h.nationalScreeningDesignated,
    lat: h.lat,
    lng: h.lng,
    chips: deriveChips(h),
    price: publicCell(h, "priceRange"),
    result: publicCell(h, "resultNotice"),
    meal: publicCell(h, "mealProvided"),
    parking: parking || undefined,
    transit: transit || undefined,
  };
}

/** [남서, 북동] 모서리. 좌표가 하나도 없으면 null */
export type Bounds = [[number, number], [number, number]] | null;

/** 좌표가 등록된 병원 전체를 감싸는 범위. 지도가 이 네 숫자 때문에 목록 전체를 받지 않게 한다 */
export function coordsBounds(list: Hospital[]): Bounds {
  const coords = list.filter(
    (h) => typeof h.lat === "number" && typeof h.lng === "number"
  );
  if (!coords.length) return null;
  const lats = coords.map((h) => h.lat as number);
  const lngs = coords.map((h) => h.lng as number);
  return [
    [Math.min(...lats), Math.min(...lngs)],
    [Math.max(...lats), Math.max(...lngs)],
  ];
}
