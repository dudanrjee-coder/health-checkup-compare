import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import IntlHospitalList, { type IntlCard } from "@/components/IntlHospitalList";
import VisitPing from "@/components/VisitPing";
import { detailPath } from "@/lib/detailPages";
import { districtEn, enHospitals } from "@/lib/international";
import { fill, INTL_LABELS, INTL_LOCALES, intlLocaleFrom, LANGUAGE_ALTERNATES } from "@/lib/intlLocales";
import { SITE_URL } from "@/lib/site";

/**
 * 외국인용 다국어 페이지 — /en /zh /zh-tw /ja /ru /mn /ar. README 77번.
 * 데이터: data/international.json(공식 영문·국제진료센터 페이지 확인값) + hospitals.json(지역).
 * 문구: lib/intlLocales.ts.
 *
 * 수익 모델은 광고뿐이다. 병원 소개·예약 대행·수수료는 하지 않는다 —
 * 외국인환자 유치는 의료해외진출법상 등록(자본금 1억 원 등) 없이는 할 수 없다.
 * 그래서 버튼은 병원 공식 페이지로 바로 보낸다.
 *
 * dynamicParams=false: 목록에 없는 경로(/abc)는 404. 정적 폴더(/guide 등)는 이 동적
 * 경로보다 우선하므로 겹치지 않는다.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return INTL_LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = intlLocaleFrom(lang);
  if (!locale) return {};
  const t = INTL_LABELS[locale];
  return {
    title: { absolute: t.title },
    description: t.description,
    /**
     * 루트 레이아웃(app/layout.tsx)의 한국어 keywords가 외국어 페이지까지 따라 나왔다.
     * Next의 metadata는 필드 단위로 덮어쓰고 `null`은 "지운다"는 뜻이라, 여기서 비운다.
     * 외국어용 keywords는 따로 넣지 않는다(구글이 keywords를 랭킹에 쓰지 않는다).
     */
    keywords: null,
    alternates: { canonical: `/${locale}`, languages: LANGUAGE_ALTERNATES },
    openGraph: { type: "website", locale: t.ogLocale, url: `${SITE_URL}/${locale}`, title: t.title, description: t.description },
    twitter: { card: "summary", title: t.title, description: t.description },
  };
}

export default async function IntlHome({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = intlLocaleFrom(lang);
  if (!locale) notFound();
  const t = INTL_LABELS[locale];

  const cards: IntlCard[] = enHospitals().map(({ hospital, intl, sidoEn }) => ({
    id: hospital.id,
    nameEn: intl.nameEn,
    nameKo: hospital.name,
    tierBadge: hospital.tier === "의료원" ? "publicMedicalCenter" : "tertiary",
    sidoEn,
    district: districtEn(hospital.region.sigungu),
    centerNameEn: intl.centerNameEn,
    languages: intl.languages,
    englishReport: intl.englishReport,
    phone: intl.phone,
    email: intl.email,
    englishUrl: intl.englishUrl,
    noteEn: intl.noteEn,
    detailHref: detailPath(hospital.id),
    checkedAt: intl.checkedAt,
  }));
  const regionCount = new Set(cards.map((c) => c.sidoEn)).size;

  return (
    <main
      lang={t.langTag}
      dir={t.dir}
      className="min-h-screen overflow-x-hidden bg-slate-50 px-4 pb-16 text-[15px] leading-relaxed text-slate-900"
    >
      <div className="mx-auto flex max-w-[960px] flex-col gap-5 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-extrabold tracking-tight" lang="ko" dir="ltr">
            건강검진병원.com
          </span>
          <nav aria-label={t.languageMenu} className="flex flex-wrap gap-1.5">
            <Link
              href="/"
              lang="ko"
              hrefLang="ko"
              className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
            >
              한국어
            </Link>
            {INTL_LOCALES.map((l) => {
              const current = l === locale;
              return (
                <Link
                  key={l}
                  href={`/${l}`}
                  lang={INTL_LABELS[l].langTag}
                  hrefLang={INTL_LABELS[l].langTag}
                  aria-current={current ? "page" : undefined}
                  className={
                    current
                      ? "rounded-full border border-blue-700 bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white"
                      : "rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
                  }
                >
                  {INTL_LABELS[l].selfName}
                </Link>
              );
            })}
          </nav>
        </div>

        <header className="flex flex-col gap-2.5 rounded-[22px] border border-slate-200 bg-gradient-to-br from-sky-100 via-white to-pink-100 px-6 py-7">
          <p className="m-0 text-[13px] font-bold uppercase tracking-wider text-blue-700">{t.eyebrow}</p>
          <h1 className="m-0 text-[clamp(26px,5vw,38px)] font-extrabold leading-tight tracking-tight">{t.h1}</h1>
          <p className="m-0 max-w-[62ch] text-slate-600">{t.lead}</p>
          <div className="mt-1 flex flex-wrap gap-1.5 text-sm">
            <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1">
              {fill(t.pillHospitals, { n: cards.length })}
            </span>
            <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1">
              {fill(t.pillRegions, { n: regionCount })}
            </span>
            <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1">{t.pillChecked}</span>
          </div>
        </header>

        {cards.length > 0 ? (
          <IntlHospitalList cards={cards} t={t} />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-5">{t.preparing}</p>
        )}

        <section aria-labelledby="how" className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="how" className="m-0 mb-3 text-xl font-bold">
            {t.howTitle}
          </h2>
          <ol className="m-0 flex flex-col gap-2 ps-5 text-slate-700">
            {t.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
          <h2 className="m-0 mb-1.5 text-base font-bold">{t.independentTitle}</h2>
          <p className="m-0">{t.independentBody}</p>
        </section>

        {/* 방문자 수 집계만 한다(화면에는 아무것도 안 나온다) — 홈과 같은 호출을 쓴다 */}
        <VisitPing />
      </div>
    </main>
  );
}
