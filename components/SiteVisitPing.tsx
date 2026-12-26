"use client";

import { useEffect } from "react";
import { INTL_LOCALES } from "@/lib/intlLocales";

/**
 * 방문 수를 **모든 쪽에서** 센다(2026-12-17 사장님 결정).
 * 전에는 홈(VisitorCounter)과 외국어 홈(VisitPing)에서만 세서, 검색·AI 답변을 보고
 * 병원 상세 쪽으로 바로 들어온 손님이 방문 수에서 빠졌다.
 *
 * - 한 사람을 하루 한 번만 세는 방식은 그대로다(/api/visit의 hc_visited 쿠키).
 * - 홈("/")과 외국어 홈("/en" 등)은 그 쪽이 이미 부르므로 여기서는 부르지 않는다.
 *   같은 순간에 두 번 부르면 쿠키가 생기기 전이라 두 번 셀 수 있어서다.
 * - 처음 열린 쪽에서 한 번만 부른다. 사이트 안에서 쪽을 옮겨도 다시 부르지 않는다
 *   (레이아웃에 있어 쪽을 옮겨도 다시 그려지지 않고, 쿠키도 중복을 막는다).
 * - 그리는 것은 없다.
 */
// "/index"·"/en.html"처럼 확장자가 붙은 주소로 열려도 같은 쪽으로 본다
const SELF_COUNTING = new Set<string>([
  "/",
  "/index",
  "/index.html",
  ...INTL_LOCALES.flatMap((l) => [`/${l}`, `/${l}.html`]),
]);

export default function SiteVisitPing() {
  useEffect(() => {
    if (navigator.webdriver) return; // 자동 조종 브라우저는 세지 않는다
    const path = location.pathname.replace(/\/+$/, "") || "/";
    if (SELF_COUNTING.has(path)) return;
    fetch("/api/visit", { cache: "no-store" }).catch(() => {});
  }, []);
  return null;
}
