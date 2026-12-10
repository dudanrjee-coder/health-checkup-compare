import type { Hospital } from "@/types/hospital";

/**
 * `sourceUrl`은 "정보를 확인한 곳"이라 병원 홈페이지가 아닐 때가 있다 — 홈페이지가 없거나
 * 닫힌 병원은 공단·심평원 조회 페이지, 웹 보관소(archive) 사본, 구청 페이지를 적어 두었다.
 * 그런 주소를 "병원 바로가기" 버튼에 걸면 병원이 아닌 곳으로 가므로 버튼을 그리지 않는다
 * (README 81번). 원본 값은 근거로 남긴다.
 *
 * 보건의료원의 공식 누리집이 군청 도메인(`*.go.kr`)인 경우가 있어 `go.kr` 전체를 막지 않는다.
 */
const NOT_HOSPITAL_HOSTS = [
  "archive.org",
  "hira.or.kr",
  "nhis.or.kr",
  "songpa.go.kr",
];

/** 병원 홈페이지 주소. 병원 것이 아니거나 없으면 undefined(버튼을 그리지 않는다) */
export function hospitalSiteUrl(
  hospital: Pick<Hospital, "sourceUrl">
): string | undefined {
  const url = hospital.sourceUrl;
  if (!url) return undefined;
  const host = /^https?:\/\/([^/:?#]+)/i.exec(url)?.[1].toLowerCase();
  if (!host) return undefined;
  return NOT_HOSPITAL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))
    ? undefined
    : url;
}

const NHIS_SOURCE = "국민건강보험공단 검진기관 조회";

/**
 * 상세 페이지 맨 아래 "출처:" 문구. 모든 병원에 "병원 공식 홈페이지"라고 쓰면
 * 홈페이지가 없거나 열리지 않아 공공기관 조회로만 확인한 병원에서는 사실과 다르므로,
 * `sourceUrl`이 가리키는 곳에 맞춰 쓴다(2026-12-10).
 */
export function sourceLabel(hospital: Pick<Hospital, "sourceUrl">): string {
  if (hospitalSiteUrl(hospital)) return `병원 공식 홈페이지, ${NHIS_SOURCE}`;
  const url = hospital.sourceUrl ?? "";
  if (/hira\.or\.kr/i.test(url)) {
    return `건강보험심사평가원 병원 정보, ${NHIS_SOURCE}`;
  }
  if (/archive\.org/i.test(url)) {
    return `병원 홈페이지의 이전 저장본, ${NHIS_SOURCE}`;
  }
  if (/nhis\.or\.kr/i.test(url)) return NHIS_SOURCE;
  return `공개된 의료기관 정보, ${NHIS_SOURCE}`;
}
