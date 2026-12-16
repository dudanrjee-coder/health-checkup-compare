import type { Metadata } from "next";
import HomeView from "@/components/HomeView";
import JsonLd from "@/components/JsonLd";
import { homeLd } from "@/lib/structuredData";
import { LANGUAGE_ALTERNATES } from "@/lib/intlLocales";

/**
 * 홈. **화면은 전부 `components/HomeView.tsx`(클라이언트 컴포넌트)에 있고, 이 파일은
 * metadata만 내보내는 얇은 서버 컴포넌트다.**
 *
 * 왜 쪼갰나: 홈 화면은 지도·검색·필터 때문에 `"use client"`여야 하는데, 클라이언트
 * 컴포넌트는 `metadata`를 내보낼 수 없다. 그래서 외국어 페이지(/en 등)에는 한국어 홈을
 * 가리키는 hreflang이 있는데 **한국어 홈에는 외국어 페이지를 가리키는 hreflang이 없는
 * 단방향 상태**였다(README 77번). hreflang은 서로 가리켜야 구글이 한 묶음으로 본다.
 *
 * 화면 결과는 쪼개기 전과 같다 — 이 파일은 `<HomeView />`만 그린다.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/", languages: LANGUAGE_ALTERNATES },
};

export default function Home() {
  return (
    <>
      {/* 구조화 데이터: 사이트 소개(lib/structuredData.ts) */}
      <JsonLd data={homeLd()} />
      <HomeView />
    </>
  );
}
