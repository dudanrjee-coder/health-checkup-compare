import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CostList, { type CostRow } from "@/components/CostList";
import HomeBreadcrumb from "@/components/HomeBreadcrumb";
import SiteNav from "@/components/SiteNav";
import { StatPill } from "@/components/RegionBits";
import { articlePath } from "@/lib/articles";
import {
  basicStat,
  cardNotes,
  costPath,
  costSidos,
  hasCostPage,
  pricedHospitals,
  sedationExtra,
  statsByDistrict,
  statsByTier,
  unlistedHospitals,
  verifiedYear,
  type PricedHospital,
} from "@/lib/checkupPrices";
import { detailPath, sidoShort } from "@/lib/detailPages";
import { formatWon } from "@/lib/formatWon";
import { hospitalsInSido } from "@/lib/regionStats";
import { SIDO_SLUG, sidoFromSlug, sidoPath } from "@/lib/sidoSlugs";
import { SITE_URL } from "@/lib/site";
import { Sido } from "@/types/hospital";

/**
 * 검진 비용 2단계 — 시·도별 병원 금액 목록(README 80번).
 * 비교할 병원이 3곳 이상인 시·도만 만들고 나머지 slug는 404다.
 * 정렬·거르기만 CostList(클라이언트)가 맡고, 목록은 서버 HTML에 전부 들어간다.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return costSidos().map((sido) => ({ sido: SIDO_SLUG[sido] }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sido: string }>;
}): Promise<Metadata> {
  const { sido: slug } = await params;
  const sido = sidoFromSlug(slug);
  if (!sido || !hasCostPage(sido)) return {};
  const list = pricedHospitals(sido);
  const short = sidoShort(sido);
  const year = verifiedYear(list);
  const male = basicStat(list, "male")!;
  const female = basicStat(list, "female")!;
  const title = `${short} 건강검진 비용 비교 — 병원 ${list.length}곳${year ? ` (${year})` : ""}`;
  const description = `${short} 병원 ${list.length}곳의 기본 종합검진 금액입니다. 중앙값은 남성 ${formatWon(male.median)}, 여성 ${formatWon(female.median)}이고, 병원별 금액과 따로 붙는 비용, 전화번호를 함께 볼 수 있습니다.`.replace(/\u00a0/g, " ");
  const canonical = costPath(sido);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { type: "website", locale: "ko_KR", url: `${SITE_URL}${canonical}`, title, description },
    twitter: { card: "summary", title, description },
  };
}

/** 지역 요약 문장. 숫자와 이름은 전부 데이터에서 계산하고, 평가는 적지 않는다 */
function summary(sido: Sido, list: PricedHospital[]): string[] {
  const total = hospitalsInSido(sido).length;
  const male = basicStat(list, "male")!;
  const female = basicStat(list, "female")!;
  const out = [
    `이 사이트에 등록된 ${sido} 병원 ${total}곳 가운데 기본 종합검진 금액을 나란히 볼 수 있는 곳은 ${list.length}곳입니다.`,
    `기본 패키지 중앙값은 남성 ${formatWon(male.median)}, 여성 ${formatWon(female.median)}입니다(${list.length}곳 기준). 남성은 ${formatWon(male.low)}부터 ${formatWon(male.high)}까지, 여성은 ${formatWon(female.low)}부터 ${formatWon(female.high)}까지 있습니다.`,
  ];

  const tiers = statsByTier(list);
  if (tiers.length > 1) {
    out.push(
      `등급별 중앙값은 ${tiers
        .map((t) => `${t.label} 남성 ${formatWon(t.male.median)}·여성 ${formatWon(t.female.median)}(${t.n}곳)`)
        .join(", ")}입니다.`
    );
  }

  const same = list.filter(({ price: { basic: b } }) => b.male && b.female && b.male.min === b.female.min).length;
  if (same > 0 && same < list.length) {
    out.push(
      `남성과 여성 금액이 같은 병원은 ${same}곳, 다른 병원은 ${list.length - same}곳입니다.`
    );
  }

  const sedation = sedationExtra(list).length;
  if (sedation > 0) {
    out.push(
      `기본 패키지에 수면내시경 비용이 따로 붙는다고 안내한 병원은 ${sedation}곳입니다. 안내가 없는 병원도 따로 받을 수 있으니 예약할 때 확인하세요.`
    );
  }
  return out;
}

const CARD = "rounded-[18px] border border-slate-200 bg-white px-5 py-4";
const H2 = "m-0 text-base font-semibold text-slate-900";
const A = "text-blue-600 hover:underline";

export default async function SidoCostPage({ params }: { params: Promise<{ sido: string }> }) {
  const { sido: slug } = await params;
  const sido = sidoFromSlug(slug);
  if (!sido || !hasCostPage(sido)) notFound();

  const list = pricedHospitals(sido);
  const short = sidoShort(sido);
  const male = basicStat(list, "male")!;
  const female = basicStat(list, "female")!;
  const districts = statsByDistrict(list);
  const unlisted = unlistedHospitals(sido);

  const rows: CostRow[] = list.map(({ hospital: h, price }) => ({
    id: h.id,
    name: h.name,
    href: detailPath(h.id),
    sigungu: h.region.sigungu?.trim() || "기타",
    tier: h.tier,
    phone: h.phone,
    verifiedAt: h.verifiedAt,
    basicName: price.basic.name,
    male: price.basic.male,
    female: price.basic.female,
    top: price.top && { name: price.top.name, male: price.top.male, female: price.top.female },
    notes: cardNotes(price),
  }));

  return (
    <main className="min-h-screen overflow-x-hidden break-keep bg-slate-50 px-4 pb-16 text-[15px] leading-relaxed text-slate-900">
      <div className="mx-auto flex max-w-[960px] flex-col gap-5 pt-5">
        <SiteNav />

        <HomeBreadcrumb trail={[{ label: "검진 비용", href: "/cost" }, { label: sido }]} />

        <header className="flex flex-col gap-2.5 rounded-[22px] border border-slate-200 bg-gradient-to-br from-sky-100 via-white to-pink-100 px-6 py-7">
          <h1 className="m-0 break-keep text-[clamp(26px,5vw,38px)] font-extrabold leading-tight tracking-tight">
            {`${short} 건강검진 비용 비교`}
          </h1>
          <p className="m-0 max-w-[60ch] text-slate-600">
            {`${sido} 병원 ${list.length}곳의 기본 종합검진 금액입니다. 병원 홈페이지나 병원이 연결한 예약 페이지에서 확인했습니다. 병원마다 들어가는 검사가 다르니 검사 항목도 함께 확인하세요.`}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <StatPill>{`병원 ${list.length}곳`}</StatPill>
            <StatPill>{`남성 중앙값 ${formatWon(male.median)}`}</StatPill>
            <StatPill>{`여성 중앙값 ${formatWon(female.median)}`}</StatPill>
          </div>
        </header>

        <section className={CARD}>
          <h2 className={H2}>{`${short} 검진 비용 한눈에`}</h2>
          <div className="mt-2 flex max-w-[72ch] flex-col gap-1.5 text-[14px] leading-relaxed text-slate-700">
            {summary(sido, list).map((s) => (
              <p key={s} className="m-0">
                {s}
              </p>
            ))}
          </div>
          {districts.length > 1 && (
            <>
              <h3 className="m-0 mt-4 text-[14px] font-semibold text-slate-900">
                비교할 병원이 3곳 이상인 시·군·구
              </h3>
              <ul className="m-0 mt-2 grid list-none grid-cols-1 gap-x-6 p-0 text-[14px] sm:grid-cols-2">
                {districts.map((d) => (
                  <li
                    key={d.label}
                    className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-slate-100 py-1.5"
                  >
                    <span className="text-slate-900">
                      {d.label}{" "}
                      <span className="text-[13px] tabular-nums text-slate-500">{`${d.n}곳`}</span>
                    </span>
                    <span className="tabular-nums text-slate-600">
                      중앙값 <span className="whitespace-nowrap">{`남 ${formatWon(d.male.median)}`}</span> ·{" "}
                      <span className="whitespace-nowrap">{`여 ${formatWon(d.female.median)}`}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <div>
            <h2 className="m-0 text-lg font-bold">병원별 기본 종합검진 금액</h2>
            <p className="m-0 mt-1 max-w-[72ch] text-[13px] leading-relaxed text-slate-500">
              처음에는 남성 금액이 낮은 병원부터 나옵니다. 금액이 범위인 곳은 낮은 쪽으로
              정렬하고, 할인 금액이 있어도 정가로 비교합니다. 상위 패키지는 그 병원이 금액을 공개한 종합·숙박 패키지 가운데
              금액이 높은 쪽 하나입니다. 순서는 평가가 아니고, 광고나 제휴와도 관계없습니다.
            </p>
          </div>
          <CostList rows={rows} />
        </section>

        {unlisted.length > 0 && (
          <section className={CARD}>
            <h2 className={H2}>금액은 있지만 위 목록에 넣지 않은 병원</h2>
            <p className="m-0 mt-1 max-w-[72ch] text-[13px] leading-relaxed text-slate-500">
              병원 안내에 문제가 있다는 뜻이 아니라, 기본 종합검진끼리 나란히 놓기 어려운
              경우입니다. 게시된 금액은 병원 이름을 누르면 볼 수 있습니다.
            </p>
            <ul className="m-0 mt-2.5 flex list-none flex-col p-0">
              {unlisted.map(({ hospital: h, reason }) => (
                <li key={h.id} className="border-b border-slate-100 py-2 text-[14px] last:border-b-0">
                  <Link href={detailPath(h.id)} prefetch={false} className={`${A} font-medium`}>
                    {h.name}
                  </Link>
                  <span className="ml-1.5 text-[13px] text-slate-500">{h.region.sigungu}</span>
                  <span className="block text-[13px] leading-relaxed text-slate-600">{reason}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={CARD}>
          <h2 className={H2}>예약 전에 확인할 것</h2>
          <ul className="m-0 mt-2 flex max-w-[68ch] list-disc flex-col gap-1 pl-5 text-[14px] leading-relaxed text-slate-700">
            <li>위내시경이 들어 있는지, 수면으로 받으면 얼마가 더 붙는지</li>
            <li>조직검사나 용종 제거를 하게 되면 비용이 어떻게 되는지</li>
            <li>올해 국가건강검진 대상이면 겹치는 검사를 어떻게 처리하는지</li>
            <li>확인일 뒤에 금액이 바뀌지 않았는지</li>
          </ul>
          <p className="m-0 mt-3 text-[14px]">
            <Link href={articlePath("national-vs-comprehensive")} className={A}>
              국가검진과 종합검진은 무엇이 다를까
            </Link>
          </p>
          <p className="m-0 mt-1 text-[14px]">
            <Link href={articlePath("checkup-preparation")} className={A}>
              검진 전날과 당일 준비사항
            </Link>
          </p>
        </section>

        <nav aria-label="다른 지역 검진 비용" className={CARD}>
          <h2 className={H2}>다른 지역 검진 비용</h2>
          <ul className="m-0 mt-2.5 flex list-none flex-wrap gap-2 p-0">
            {costSidos()
              .filter((s) => s !== sido)
              .map((s) => (
                <li key={s}>
                  <Link
                    href={costPath(s)}
                    prefetch={false}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-slate-200 bg-white px-3.5 text-[14px] text-slate-700 hover:border-blue-600 hover:text-blue-700"
                  >
                    {sidoShort(s)}
                  </Link>
                </li>
              ))}
          </ul>
          <p className="m-0 mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
            <Link href="/cost" className={A}>
              전국 지역별 비용 보기 →
            </Link>
            <Link href={sidoPath(sido)} className={A}>
              {`${short} 검진 병원 전체 목록 →`}
            </Link>
          </p>
        </nav>

        <p className="m-0 text-[13px] text-slate-500">
          금액이 다르면{" "}
          <Link href="/guide#contact" className={A}>
            이용 안내의 오류 제보
          </Link>
          로 알려주세요.
        </p>
      </div>
    </main>
  );
}
