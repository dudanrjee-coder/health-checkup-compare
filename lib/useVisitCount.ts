"use client";

import { useEffect, useState } from "react";

export interface VisitCounts {
  total: number;
  today: number;
}

/**
 * `/api/visit`를 한 번 부르고 결과를 돌려준다. **부르는 것 자체가 방문 집계다** —
 * 라우트가 KST 자정 기준으로 오늘·누적을 올리고 `hc_visited` 쿠키를 심는다.
 *
 * 원래 `components/VisitorCounter.tsx` 안에 있던 로직을 그대로 옮겼다. 숫자를 보여 주는
 * 홈(VisitorCounter)과 집계만 하는 외국어 페이지(VisitPing)가 **같은 호출을 쓰게**
 * 하려는 것이다. 호출 방식이 갈라지면 한쪽만 고쳐져 집계가 어긋난다.
 *
 * 중복은 라우트의 `hc_visited` 쿠키가 막는다. 쿠키 path가 `/`라서 한국어 페이지와
 * 외국어 페이지(`/en` 등)가 같은 쿠키를 쓴다 — 같은 사람이 둘 다 봐도 하루 한 번만
 * 센다. 그래서 여기서는 따로 중복을 막지 않는다(막아 두면 /en → / 로 이동했을 때
 * 홈이 숫자를 못 받아 와 카운터가 사라진다).
 *
 * KV 미설정 등으로 라우트가 `{total: null, today: null}`을 주면 null을 돌려준다.
 */
export function useVisitCount(): VisitCounts | null {
  const [counts, setCounts] = useState<VisitCounts | null>(null);

  useEffect(() => {
    if (navigator.webdriver) return; // 자동 조종 브라우저는 세지 않는다
    fetch("/api/visit", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.total === "number" && typeof data.today === "number") {
          setCounts({ total: data.total, today: data.today });
        }
      })
      .catch(() => {});
  }, []);

  return counts;
}
