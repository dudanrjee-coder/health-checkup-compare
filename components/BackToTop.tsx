"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * 모든 페이지의 "맨 위로" 버튼. SiteFooter가 한 번 렌더한다(app/layout.tsx는 건드리지 않는다).
 *
 * - 300px 넘게 내렸을 때만 보인다. 감시 대상은 window 스크롤과, 자체 스크롤을 갖는
 *   영역 중 `data-scroll-to-top` 속성이 붙은 것(홈 데스크톱의 병원 리스트 패널)이다.
 *   scroll 이벤트는 버블링하지 않으므로 document에 capture로 단다.
 * - 누르면 window와 표시된 영역을 함께 맨 위로 올린다(예전 홈 버튼과 같은 동작).
 * - 라벨은 경로의 언어를 따른다: 외국어 페이지(/en 등)는 lib/intlLocales.ts의 backToTop,
 *   그 밖은 한국어. 아랍어(dir="rtl")는 왼쪽 아래, 나머지는 오른쪽 아래.
 *   언어별 라벨은 서버 컴포넌트(SiteFooter)가 골라 props로 넘긴다 — 여기서 INTL_LABELS를
 *   import하면 7개 언어의 병원 메모까지 모든 페이지의 클라이언트 JS에 실린다.
 * - 하단 운영 안내 문장을 가리지 않도록 SiteFooter 쪽에 아래 여백을 둔다.
 */
const SCROLL_TARGET = "[data-scroll-to-top]";
const THRESHOLD = 300;

export interface BackToTopLabel {
  label: string;
  rtl: boolean;
}

export default function BackToTop({ intl }: { intl: Record<string, BackToTopLabel> }) {
  const pathname = usePathname() ?? "/";
  const seg = pathname.split("/")[1] ?? "";
  const current = Object.prototype.hasOwnProperty.call(intl, seg) ? intl[seg] : undefined;
  const label = current?.label ?? "맨 위로";
  const rtl = current?.rtl ?? false;

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const areas = Array.from(document.querySelectorAll<HTMLElement>(SCROLL_TARGET));
      setVisible(window.scrollY > THRESHOLD || areas.some((el) => el.scrollTop > THRESHOLD));
    };
    update();
    document.addEventListener("scroll", update, { passive: true, capture: true });
    return () => document.removeEventListener("scroll", update, { capture: true });
  }, [pathname]);

  const toTop = () => {
    document.querySelectorAll<HTMLElement>(SCROLL_TARGET).forEach((el) => el.scrollTo({ top: 0, behavior: "smooth" }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label={label}
      title={label}
      aria-hidden={visible ? undefined : true}
      tabIndex={visible ? undefined : -1}
      className={`fixed bottom-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border-[0.5px] border-slate-300 bg-white text-slate-600 shadow-md transition-opacity duration-300 hover:bg-slate-50 ${
        rtl ? "left-4" : "right-4"
      } ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        ↑
      </span>
    </button>
  );
}
