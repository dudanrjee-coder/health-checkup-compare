import Link from "next/link";
import { Fragment } from "react";

import BackToTop, { type BackToTopLabel } from "@/components/BackToTop";
import { INTL_LABELS, INTL_LOCALES } from "@/lib/intlLocales";

/**
 * 모든 페이지 맨 아래 운영 안내 줄. app/layout.tsx가 {children} 뒤에 한 번 넣는다.
 *
 * 예전에는 홈(app/page.tsx)에만 있어서 나머지 페이지에서는 사이트 소개·
 * 개인정보처리방침·문의로 가는 링크가 없었다(2026-11-21 점검). 홈의 하단은
 * 지우고 여기로 옮겼으므로 홈에서도 한 번만 나온다.
 *
 * "맨 위로" 버튼(BackToTop)도 여기서 한 번 렌더해 모든 페이지에 나오게 한다.
 * 버튼이 화면 아래 16~60px에 떠 있으므로, 맨 아래까지 내렸을 때 운영 안내 문장을
 * 가리지 않게 footer 아래 여백을 pb-20(80px)으로 둔다.
 */
/** 외국어 페이지별 버튼 라벨·방향. 필요한 값만 추려 클라이언트로 넘긴다 */
const BACK_TO_TOP_INTL: Record<string, BackToTopLabel> = Object.fromEntries(
  INTL_LOCALES.map((l) => [l, { label: INTL_LABELS[l].backToTop, rtl: INTL_LABELS[l].dir === "rtl" }])
);

const FOOTER_LINKS = [
  { label: "사이트 소개", href: "/about" },
  { label: "개인정보처리방침", href: "/privacy" },
  { label: "문의", href: "/contact" },
  { label: "광고 문의", href: "/advertise" },
];

/** 함께 운영하는 사이트. 이 사이트는 빼고 다른 세 곳만 넣는다(2026-12-31) */
const FAMILY_SITES = [
  { name: "어르신지원금.com", desc: "부모님이 받을 수 있는 혜택", href: "https://xn--jj0bp0t0rhy0cwub5yi.com/" },
  { name: "사장님지원금.com", desc: "소상공인 지원금·입찰", href: "https://xn--jj0b74goxoy3fn4ap0g.com/" },
  { name: "소왓시네마", desc: "단편 영상·옛날이야기", href: "https://sowhatcinema.com/" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white px-4 pb-20 pt-6">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 text-center">
        <nav
          aria-label="운영 안내"
          className="flex flex-wrap items-center justify-center gap-x-1 text-sm text-slate-600"
        >
          {FOOTER_LINKS.map((link, i) => (
            <Fragment key={link.href}>
              {i > 0 && (
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
              )}
              <Link
                href={link.href}
                className="rounded px-1.5 py-1 hover:text-slate-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                {link.label}
              </Link>
            </Fragment>
          ))}
        </nav>
        <p className="m-0 break-keep text-xs leading-relaxed text-slate-500">
          검진 비용과 운영 방식은 병원 사정에 따라 바뀔 수 있으니, 예약 전에 병원에 직접
          확인해 주세요.
        </p>
        <nav
          aria-label="함께 운영하는 사이트"
          className="mt-4 w-full break-keep border-t border-slate-200 pt-4"
        >
          <p className="m-0 mb-2 text-sm font-semibold text-slate-700">함께 운영하는 사이트</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {FAMILY_SITES.map((site) => (
              <a
                key={site.href}
                href={site.href}
                target="_blank"
                rel="noopener"
                className="flex min-h-[56px] flex-col justify-center rounded-lg border border-slate-300 px-3 py-2 text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <span className="text-base font-semibold">{site.name}</span>
                <span className="text-sm text-slate-600">{site.desc}</span>
                <span className="sr-only"> (새 창)</span>
              </a>
            ))}
          </div>
        </nav>
      </div>
      <BackToTop intl={BACK_TO_TOP_INTL} />
    </footer>
  );
}
