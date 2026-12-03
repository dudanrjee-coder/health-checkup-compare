import type { Metadata } from "next";
import Link from "next/link";
import EnHospitalList, { type EnCard } from "@/components/EnHospitalList";
import { detailPath } from "@/lib/detailPages";
import { districtEn, enHospitals } from "@/lib/international";
import { SITE_URL } from "@/lib/site";
import type { Tier } from "@/types/hospital";

/**
 * 영어 페이지(/en) — 한국에서 건강검진을 받으려는 외국인용 병원 비교.
 * 데이터: data/international.json(공식 영문·국제진료센터 페이지에서 확인한 값)
 *        + hospitals.json(지역·등급). README 77번 참고.
 *
 * 수익 모델은 광고뿐이다. 병원 소개·예약 대행·수수료는 하지 않는다 —
 * 외국인환자 유치는 의료해외진출법상 등록(자본금 1억 원 등) 없이는 할 수 없다.
 * 그래서 예약 버튼은 병원 공식 페이지로 바로 보낸다.
 */

const TITLE = "Health Checkups in Korea for Foreigners — Compare Hospitals";
const DESCRIPTION =
  "Compare Korean hospitals that offer health checkups to international patients: international centers, interpreter languages, English result reports and official contacts.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/en", languages: { ko: "/", en: "/en" } },
  openGraph: { type: "website", locale: "en_US", url: `${SITE_URL}/en`, title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const TIER_EN: Record<Tier, string> = {
  상급종합병원: "Tertiary hospital",
  종합병원: "General hospital",
  병원: "Hospital",
  의료원: "Public medical center",
};

const STEPS = [
  "Choose a hospital and contact its international center by email or phone. Many ask for your passport details and preferred date.",
  "Confirm the package, price and what language support you will get. Prices are set by each hospital.",
  "Fast from 9 pm the night before (water is usually allowed until midnight). Follow the hospital's own instructions.",
  "Bring your passport. Most checkups finish within one morning.",
  "Results usually come after one to two weeks, by consultation, email or post, depending on the hospital.",
];

export default function EnglishHome() {
  const list = enHospitals();
  const cards: EnCard[] = list.map(({ hospital, intl, sidoEn }) => ({
    id: hospital.id,
    nameEn: intl.nameEn,
    nameKo: hospital.name,
    sidoEn,
    district: districtEn(hospital.region.sigungu),
    tierEn: TIER_EN[hospital.tier],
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
    <main lang="en" className="min-h-screen overflow-x-hidden bg-slate-50 px-4 pb-16 text-[15px] leading-relaxed text-slate-900">
      <div className="mx-auto flex max-w-[960px] flex-col gap-5 pt-5">
        <nav aria-label="Language" className="flex items-center justify-between gap-3">
          <span className="font-extrabold tracking-tight">건강검진병원.com</span>
          <Link
            href="/"
            lang="ko"
            hrefLang="ko"
            className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            한국어
          </Link>
        </nav>

        <header className="flex flex-col gap-2.5 rounded-[22px] border border-slate-200 bg-gradient-to-br from-sky-100 via-white to-pink-100 px-6 py-7">
          <p className="m-0 text-[13px] font-bold uppercase tracking-wider text-blue-700">Health screening in Korea</p>
          <h1 className="m-0 text-[clamp(26px,5vw,38px)] font-extrabold leading-tight tracking-tight">
            Compare hospitals that offer health checkups to foreigners
          </h1>
          <p className="m-0 max-w-[62ch] text-slate-600">
            See which Korean hospitals have an international center, which languages their coordinators speak, and
            whether you can get your checkup report in English. Then contact the hospital directly — we take no fees.
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5 text-sm">
            <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1">{`${cards.length} hospitals`}</span>
            <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1">{`${regionCount} regions`}</span>
            <span className="rounded-full border border-white/60 bg-white/70 px-3 py-1">Checked on official hospital sites</span>
          </div>
        </header>

        {cards.length > 0 ? (
          <EnHospitalList cards={cards} />
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-5">The hospital list is being prepared.</p>
        )}

        <section aria-labelledby="how" className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 id="how" className="m-0 mb-3 text-xl font-bold">
            How a health checkup in Korea usually works
          </h2>
          <ol className="m-0 flex flex-col gap-2 pl-5 text-slate-700">
            {STEPS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
          <h2 className="m-0 mb-1.5 text-base font-bold">Independent information</h2>
          <p className="m-0">
            We list hospitals for free and never take money from them, and we do not book or arrange treatment. Prices,
            language support and procedures can change, so please confirm with the hospital before you travel.
          </p>
        </section>
      </div>
    </main>
  );
}
