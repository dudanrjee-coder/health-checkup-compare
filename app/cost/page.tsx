import type { Metadata } from "next";
import Link from "next/link";
import HomeBreadcrumb from "@/components/HomeBreadcrumb";
import SiteNav from "@/components/SiteNav";
import { StatPill, TierDot } from "@/components/RegionBits";
import { articleBySlug, articlePath, formatArticleDate, type Article } from "@/lib/articles";
import {
  basicStat,
  biopsyExtra,
  costPath,
  hasCostPage,
  MIN_SAMPLE,
  pricedHospitals,
  sedationExtra,
  sedationRange,
  statsByTier,
  verifiedSpan,
  verifiedYear,
  type Stat,
} from "@/lib/checkupPrices";
import { sidoShort } from "@/lib/detailPages";
import { formatWon, formatWonRange } from "@/lib/formatWon";
import { sidosWithHospitals } from "@/lib/regionStats";
import { sidoPath } from "@/lib/sidoSlugs";
import { SITE_URL } from "@/lib/site";

/**
 * 검진 비용 1단계 — 전국 지역별 기본 종합검진 금액(README 80번).
 * 서버 컴포넌트이고, 숫자는 전부 data/checkup-prices.json에서 계산한다.
 */

const priced = pricedHospitals();
const year = verifiedYear(priced);
const TITLE = `지역별 건강검진 비용 비교 — 병원 ${priced.length}곳${year ? ` (${year})` : ""} | 전국 건강검진 병원`;
const DESCRIPTION = `병원 홈페이지나 병원이 연결한 예약 페이지에 게시된 기본 종합검진 금액을 시·도별로 모았습니다. 병원 ${priced.length}곳의 남성·여성 중앙값과 금액 범위, 따로 붙는 비용을 볼 수 있습니다.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/cost" },
  openGraph: { type: "website", locale: "ko_KR", url: `${SITE_URL}/cost`, title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const CARD = "rounded-[18px] border border-slate-200 bg-white px-5 py-4";
const H2 = "m-0 text-base font-semibold text-slate-900";
const BODY = "mt-2 flex max-w-[68ch] flex-col gap-2 text-[14px] leading-relaxed text-slate-700";
const A = "text-blue-600 hover:underline";

const READ_MORE = [
  "checkup-cost-differences",
  "national-vs-comprehensive",
  "endoscopy-vs-upper-gi",
  "checkup-preparation",
  "finding-checkup-center",
];

/** 표의 남성·여성 칸. 중앙값 아래에 범위를 작게 적는다 */
function StatCell({ stat }: { stat: Stat }) {
  return (
    <td className="px-2 py-2.5 text-right align-top tabular-nums last:pr-4 sm:px-4 sm:last:pr-5">
      <b className="block whitespace-nowrap text-[15px] text-slate-900">{formatWon(stat.median)}</b>
      <span className="block whitespace-nowrap text-[11px] leading-snug tracking-tight text-slate-500 sm:text-[12px] sm:tracking-normal">
        {formatWonRange({ min: stat.low, max: stat.high })}
      </span>
    </td>
  );
}

const TH = "px-2 py-2.5 text-right text-[13px] font-medium text-slate-500 sm:px-4";

export default function CostPage() {
  const male = basicStat(priced, "male")!;
  const female = basicStat(priced, "female")!;
  const span = verifiedSpan(priced);
  const rows = sidosWithHospitals().map((sido) => {
    const list = pricedHospitals(sido);
    return {
      sido,
      n: list.length,
      male: basicStat(list, "male"),
      female: basicStat(list, "female"),
      href: hasCostPage(sido) ? costPath(sido) : sidoPath(sido),
    };
  });
  const tiers = statsByTier(priced);
  const sedation = sedationExtra(priced).length;
  const sedationWon = sedationRange(priced);
  const biopsy = biopsyExtra(priced).length;
  const differ = priced.filter(
    ({ price: { basic } }) => basic.male && basic.female && basic.female.min > basic.male.min
  ).length;
  const articles = READ_MORE.map(articleBySlug).filter((a): a is Article => Boolean(a));

  return (
    <main className="min-h-screen overflow-x-hidden break-keep bg-slate-50 px-4 pb-16 text-[15px] leading-relaxed text-slate-900">
      <div className="mx-auto flex max-w-[960px] flex-col gap-5 pt-5">
        <SiteNav />

        <HomeBreadcrumb trail={[{ label: "검진 비용" }]} />

        <header className="flex flex-col gap-2.5 rounded-[22px] border border-slate-200 bg-gradient-to-br from-sky-100 via-white to-pink-100 px-6 py-7">
          <h1 className="m-0 text-[clamp(26px,5vw,38px)] font-extrabold leading-tight tracking-tight">
            지역별 건강검진 비용
          </h1>
          <p className="m-0 max-w-[60ch] text-slate-600">
            병원 홈페이지나 병원이 연결한 예약 페이지에 올라온 종합검진 금액 가운데
            기본 패키지만 골라 지역별로 모았습니다. 지역을 누르면 병원마다 얼마인지, 무엇이 따로 붙는지 볼 수
            있습니다.
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <StatPill>{`비교한 병원 ${priced.length}곳`}</StatPill>
            <StatPill>{`남성 중앙값 ${formatWon(male.median)}`}</StatPill>
            <StatPill>{`여성 중앙값 ${formatWon(female.median)}`}</StatPill>
          </div>
        </header>

        <section className="overflow-hidden rounded-[18px] border border-slate-200 bg-white">
          <div className="px-5 pb-3 pt-4">
            <h2 className={H2}>시·도별 기본 종합검진 금액</h2>
            <p className="m-0 mt-1 text-[13px] leading-relaxed text-slate-500">
              굵은 숫자는 중앙값(금액을 순서대로 놓았을 때 가운데 값)이고, 아래는 가장
              낮은 금액과 가장 높은 금액입니다.
            </p>
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50">
                <th scope="col" className="px-5 py-2.5 text-left text-[13px] font-medium text-slate-500">
                  지역
                </th>
                <th scope="col" className={TH}>남성</th>
                <th scope="col" className={`${TH} pr-4 sm:pr-5`}>여성</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.sido} className="border-b border-slate-100 last:border-b-0">
                  <th scope="row" className="py-2.5 pl-5 pr-2 text-left align-top font-normal">
                    <Link href={r.href} className={`${A} break-keep text-[15px] font-bold`}>
                      {sidoShort(r.sido)}
                    </Link>
                    <span className="block text-[12px] tabular-nums text-slate-500">{`병원 ${r.n}곳`}</span>
                  </th>
                  {r.male && r.female ? (
                    <>
                      <StatCell stat={r.male} />
                      <StatCell stat={r.female} />
                    </>
                  ) : (
                    <td colSpan={2} className="break-keep px-2 py-2.5 pr-4 text-right align-top text-[13px] text-slate-500 sm:pr-5">
                      {`비교할 병원이 ${MIN_SAMPLE}곳보다 적어 중앙값을 내지 않습니다. 지역을 누르면 병원 목록으로 갑니다.`}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50">
                <th scope="row" className="py-2.5 pl-5 pr-2 text-left align-top">
                  <span className="text-[15px]">전국</span>
                  <span className="block whitespace-nowrap text-[12px] font-normal tabular-nums text-slate-500">{`병원 ${priced.length}곳`}</span>
                </th>
                <StatCell stat={male} />
                <StatCell stat={female} />
              </tr>
            </tfoot>
          </table>
        </section>

        <section className={CARD}>
          <h2 className={H2}>병원 등급별로 보면</h2>
          <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-2">
            {tiers.map((t) => (
              <li key={t.tier} className="rounded-xl bg-slate-50 px-4 py-3 text-[14px]">
                <p className="m-0 flex items-center gap-1.5 font-bold">
                  <TierDot tier={t.tier} />
                  {t.tier}
                  <span className="font-normal tabular-nums text-slate-500">{`${t.n}곳`}</span>
                </p>
                <p className="m-0 mt-1 tabular-nums text-slate-700">
                  {`중앙값 남성 ${formatWon(t.male.median)} · 여성 ${formatWon(t.female.median)}`}
                </p>
              </li>
            ))}
          </ul>
          <p className="m-0 mt-3 max-w-[68ch] text-[13px] leading-relaxed text-slate-500">
            등급은 병원 규모와 역할에 따른 구분입니다. 금액이 높다고 검사가 더 낫다는
            뜻은 아니고, 기본 패키지에 들어가는 검사 수부터 서로 다릅니다.
          </p>
        </section>

        <section className={CARD}>
          <h2 className={H2}>금액을 볼 때 알아 둘 점</h2>
          <div className={BODY}>
            <p className="m-0">
              <b>기본 패키지라도 병원마다 검사가 다릅니다.</b> 위내시경이나 초음파, CT가
              들어 있는 곳도 있고 빠진 곳도 있습니다. 금액만 나란히 놓지 말고, 병원별
              안내에서 검진센터 홈페이지로 들어가 검사 항목을 함께 확인하세요.
            </p>
            <p className="m-0">
              <b>수면내시경 비용을 따로 받는 곳이 있습니다.</b>{" "}
              {`기본 패키지에 수면내시경 비용이 따로 붙는다고 안내한 병원이 ${sedation}곳입니다.`}
              {sedationWon &&
                ` 추가 금액까지 적은 ${sedationWon.n}곳은 ${formatWon(sedationWon.low)}에서 ${formatWon(sedationWon.high)} 사이였습니다.`}{" "}
              아무 말이 없는 병원도 따로 받을 수 있으니 예약할 때 물어보세요.
            </p>
            <p className="m-0">
              <b>조직검사나 용종 제거도 검사 중에 더해질 수 있습니다.</b>{" "}
              {`조직검사 비용이 별도라고 안내한 병원은 ${biopsy}곳입니다.`}
            </p>
            <p className="m-0">
              <b>여성 금액이 더 높은 곳이 있습니다.</b>{" "}
              {`비교한 ${priced.length}곳 가운데 ${differ}곳은 여성 기본 패키지 금액이 남성보다 높습니다.`}{" "}
              유방촬영이나 자궁 관련 검사가 들어 있는지 검사 항목에서 확인해 보세요.
            </p>
            <p className="m-0">
              <b>국가건강검진은 이 금액과 별개입니다.</b> 일반건강검진은 본인이 내는 돈이
              없고, 여기 있는 금액은 본인이 비용을 내는 종합검진입니다. 올해 국가검진
              대상이라면{" "}
              <Link href={articlePath("national-vs-comprehensive")} className={A}>
                국가검진과 종합검진의 차이
              </Link>
              를 먼저 읽고, 겹치는 검사를 어떻게 처리하는지 병원에 물어보세요.
            </p>
          </div>
        </section>

        <section className={CARD}>
          <h2 className={H2}>금액을 모은 방법</h2>
          <div className={BODY}>
            <p className="m-0">
              {`병원 홈페이지의 검진 안내와 비급여 고지, 병원이 연결한 예약 페이지에 게시된 금액을 ${formatArticleDate(span.from)}부터 ${formatArticleDate(span.to)} 사이에 확인했습니다.`}{" "}
              게시되지 않은 금액을 추정하거나 다른 병원 값으로 채우지 않았습니다.
            </p>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
              <li>
                성인이 받는 일반 종합검진 가운데 금액이 가장 낮은 패키지를 기본 패키지로
                삼았습니다. 이름이 실속·알뜰이어도 종합검진이면 넣었습니다.
              </li>
              <li>
                혈액검사만 하는 패키지, 20·30대 전용, 예비부부·여성 전용, 뇌·심장 같은
                부위별 패키지, 공단검진에 이어 받는 패키지, 채용검진은 넣지 않았습니다.
                더 낮은 패키지가 있어도 누구를 위한 것인지, 무엇이 들었는지 알 수 없으면
                비교에서 빼고 병원 카드에 따로 적었습니다.
              </li>
              <li>
                40대도 받을 수 있는 패키지면 나이 조건이 있어도 넣고, 병원이 밝힌 나이
                조건을 카드에 적었습니다.
              </li>
              <li>
                할인 금액이 함께 안내된 곳은 정가로 비교했습니다. 할인 금액만 있고 정가를
                알 수 없는 곳은 넣지 않았습니다.
              </li>
              <li>
                금액이 정해진 지 3년이 넘은 곳(기준일이나 변경일이 2023년 12월 10일
                전)은 넣지 않았습니다. 병원이 날짜를 적어 둔 곳은 카드에 그 날짜를 보여
                줍니다.
              </li>
              <li>
                나이나 선택 검사에 따라 한 패키지의 금액이 달라지면 범위로 보여 주고,
                낮은 쪽으로 계산했습니다. 여러 단계의 금액을 한 줄로 묶어 적은 병원은 첫
                단계 금액을 쓰고, 묶여 있던 범위를 카드에 적었습니다.
              </li>
              <li>{`병원이 ${MIN_SAMPLE}곳보다 적은 묶음은 중앙값을 내지 않았습니다.`}</li>
            </ul>
            <p className="m-0">
              광고나 제휴 여부는 순서나 표시 내용에 영향을 주지 않습니다. 금액은 병원
              사정에 따라 바뀔 수 있으니 예약 전에 전화로 한 번 더 확인하세요. 다른
              금액을 발견하면{" "}
              <Link href="/guide#contact" className={A}>
                이용 안내의 오류 제보
              </Link>
              로 알려주세요.
            </p>
          </div>
        </section>

        <section className={CARD}>
          <h2 className={H2}>함께 읽으면 좋은 글</h2>
          <ul className="m-0 mt-2.5 flex list-none flex-col gap-1.5 p-0">
            {articles.map((a) => (
              <li key={a.slug}>
                <Link href={articlePath(a.slug!)} className={`${A} text-[14px]`}>
                  {a.title}
                </Link>
                <span className="ml-1.5 text-[13px] text-slate-500">{a.summary}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
