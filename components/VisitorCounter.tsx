"use client";

import { useVisitCount } from "@/lib/useVisitCount";

/**
 * 홈 하단의 "오늘 N명 · 누적 N명 방문". 호출은 `useVisitCount`가 한다 —
 * 외국인용 페이지의 `VisitPing`과 같은 호출을 쓴다.
 */
export default function VisitorCounter() {
  const counts = useVisitCount();

  if (!counts) return null;

  return (
    <span className="text-xs text-slate-500">
      오늘 {counts.today.toLocaleString()}명 · 누적 {counts.total.toLocaleString()}명
      방문
    </span>
  );
}
