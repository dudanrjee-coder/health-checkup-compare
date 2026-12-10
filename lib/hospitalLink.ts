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
