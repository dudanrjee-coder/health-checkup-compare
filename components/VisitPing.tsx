"use client";

import { useVisitCount } from "@/lib/useVisitCount";

/**
 * 방문 집계만 하고 아무것도 그리지 않는다. 외국인용 다국어 페이지(`/en` 등)가 쓴다.
 *
 * 왜 숫자를 안 보여 주나: 카운터 문구("오늘 N명 · 누적 N명 방문")는 한국어이고,
 * 외국인용 페이지는 7개 언어라 번역 문구가 따로 필요하다. 지금 필요한 건 집계뿐이라
 * 호출만 하고 화면에는 내지 않는다(README 77번).
 *
 * 홈과 같은 `useVisitCount`를 쓰므로 호출 방식·중복 방지가 홈과 똑같다.
 */
export default function VisitPing() {
  useVisitCount();
  return null;
}
