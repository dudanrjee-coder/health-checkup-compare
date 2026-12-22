/**
 * 쿠팡 파트너스 다이나믹 배너 (홈, 아주 넓은 PC 화면의 오른쪽 여백에만).
 * - 사장님이 쿠팡 파트너스에서 만든 배너(id 1070813, 카테고리 베스트·생활용품·160x600)를 iframe으로 띄운다.
 * - 쿠팡 정책상 화면을 따라다니는(플로팅·고정) 배너는 금지 → position:absolute로 쪽과 함께 스크롤된다.
 * - 1720px 미만 화면에서는 여백이 없으므로 숨긴다(iframe도 그리지 않음).
 * - 병원 목록·비교 정보와 섞여 보이지 않도록 지도 칸 바깥 여백에만 둔다. 끄려면 BANNER_ID를 0으로.
 */
"use client";

import { useEffect, useState } from "react";

const BANNER_ID = 1070813;
const TRACKING = "AF3309769";
const W = 160;
const H = 600;
const MIN_VIEW = 1720;
const FEE =
  "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

export default function CoupangSideBanner() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${MIN_VIEW}px)`);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  if (!BANNER_ID || !wide) return null;
  const src = `https://ads-partners.coupang.com/widgets.html?id=${BANNER_ID}&template=carousel&trackingCode=${TRACKING}&subId=&width=${W}&height=${H}&tsource=`;
  return (
    <aside
      aria-label="쿠팡 광고"
      className="absolute top-0 w-[180px] text-center"
      // 목록·지도 칸 오른쪽 끝에서, 남은 오른쪽 여백의 가운데쯤
      style={{ left: "calc(100% + (100vw - 80rem) / 4 - 82px)" }}
    >
      <p className="mb-1.5 text-[15px] font-bold text-slate-700">광고</p>
      <iframe
        src={src}
        width={W}
        height={H}
        title="쿠팡 상품 광고"
        loading="lazy"
        referrerPolicy="unsafe-url"
        className="mx-auto block rounded-lg bg-white shadow-md"
        style={{ border: 0 }}
      />
      <p className="mt-2 text-left text-[14px] leading-snug text-slate-600" style={{ wordBreak: "keep-all" }}>{FEE}</p>
    </aside>
  );
}
