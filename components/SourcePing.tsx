"use client";

import { useEffect } from "react";

/**
 * 어디서 들어왔는지 한 번 알린다(functions/api/src.js, 2026-12-17 "AI 유입 측정").
 * 보내는 것은 앞 사이트의 도메인 이름과 주소의 utm_source뿐이다. 서버는 갈래(ChatGPT·네이버 등)별
 * 날짜별 숫자만 남긴다. 방문 수(/api/visit, 하루 한 번 셈)와는 따로 센다 — 병원 상세 쪽으로 바로
 * 들어오는 AI·검색 손님도 세기 위해 모든 쪽에 둔다.
 *
 * - 같은 탭에서 사이트 안을 옮겨 다니는 것은 세지 않는다(sessionStorage 표시).
 * - 우리 사이트 안에서 온 것(referrer가 같은 주소)은 세지 않는다.
 * - 그리는 것은 없다.
 */
export default function SourcePing() {
  useEffect(() => {
    if (navigator.webdriver) return; // 자동 조종 브라우저는 세지 않는다
    try {
      if (sessionStorage.getItem("hc_src")) return;
      sessionStorage.setItem("hc_src", "1");
    } catch {
      return; // 저장소를 못 쓰면 중복을 막을 수 없어 보내지 않는다
    }
    let host = "";
    try {
      host = document.referrer ? new URL(document.referrer).hostname : "";
    } catch {}
    if (host && host === location.hostname) return;
    const utm = new URLSearchParams(location.search).get("utm_source") ?? "";
    fetch(`/api/src?r=${encodeURIComponent(host)}&u=${encodeURIComponent(utm)}`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  }, []);
  return null;
}
