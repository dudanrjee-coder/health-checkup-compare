"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AD_BUILD_DAY, activeOn, kstToday, slotCandidates, type AdBanner, type AdSlotName } from "@/lib/ads";

/**
 * 기간제 배너 광고 자리. 내용은 data/ads.json의 banners에서만 온다(lib/ads.ts).
 *
 * - 첫 렌더(서버 HTML·하이드레이션)는 빌드한 날 기준, 마운트 뒤에는 오늘(한국 시간) 기준으로
 *   다시 걸러 종료일이 지난 광고를 숨긴다.
 * - 높이는 고정이라 이미지가 늦게 떠도 아래 내용이 밀리지 않는다.
 * - 비었을 때: emptyHint가 있으면 "광고 문의" 한 줄, 없으면(지역 자리) 아무것도 그리지 않는다.
 * - 병원 비교 내용과 헷갈리지 않게 회색 배경·점선 테두리와 오른쪽 위 '광고' 라벨을 붙인다.
 */
export default function AdSlot({
  slot,
  sido,
  emptyHint = false,
  className = "",
}: {
  slot: AdSlotName;
  sido?: string;
  emptyHint?: boolean;
  className?: string;
}) {
  const candidates = useMemo(() => slotCandidates(slot, sido), [slot, sido]);
  const [day, setDay] = useState(AD_BUILD_DAY);
  useEffect(() => {
    setDay(kstToday());
  }, []);
  const banners = activeOn(candidates, day);

  if (banners.length === 0) {
    if (!emptyHint) return null;
    return (
      <p
        className={`m-0 flex h-9 items-center justify-center gap-1 text-center text-xs text-slate-400 ${className}`}
      >
        이 자리에 광고를 싣고 싶으시면 →
        <Link href="/advertise" className="font-medium text-slate-500 underline underline-offset-2 hover:text-slate-700">
          광고 문의
        </Link>
      </p>
    );
  }

  return (
    <aside aria-label="광고" className={`grid gap-3 ${banners.length > 1 ? "sm:grid-cols-2" : ""} ${className}`}>
      {banners.map((b) => (
        <BannerItem key={b.id} banner={b} />
      ))}
    </aside>
  );
}

function BannerItem({ banner: b }: { banner: AdBanner }) {
  return (
    <a
      href={b.url}
      target="_blank"
      rel="sponsored noopener"
      className="relative block h-[96px] overflow-hidden rounded-xl border border-dashed border-slate-400 bg-slate-100 text-left no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600 sm:h-[110px]"
    >
      {b.type === "image" ? (
        // 광고 이미지는 외부 주소라 next/image 최적화 대상이 아니다. 칸 크기가 고정이라 밀림 없음
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={b.image}
          alt={`${b.title || `${b.advertiser} 광고`} (새 창)`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="flex h-full flex-col justify-center gap-1 px-4 pr-12">
          {b.title && (
            <span className="line-clamp-1 text-[15px] font-bold text-slate-900">{b.title}</span>
          )}
          {b.text && (
            <span className="line-clamp-2 text-[13px] leading-snug text-slate-700">{b.text}</span>
          )}
          <span className="line-clamp-1 text-[11px] text-slate-500">{b.advertiser}</span>
          <span className="sr-only">(새 창)</span>
        </span>
      )}
      <span className="absolute right-1.5 top-1.5 rounded bg-white/90 px-1.5 py-px text-[10px] font-bold leading-4 text-slate-600 ring-1 ring-slate-300">
        광고
      </span>
    </a>
  );
}
