import type { Metadata } from "next";
import Link from "next/link";
import ArticleLayout, { ArticleLink, ArticleSteps, ArticleTable } from "@/components/ArticleLayout";
import { INFO_LIST, INFO_P } from "@/components/InfoPage";
import { articlePath } from "@/lib/articles";
import {
  basicStat,
  biopsyExtra,
  costPath,
  costSidos,
  pricedHospitals,
  sedationExtra,
  sedationRange,
  statsByTier,
} from "@/lib/checkupPrices";
import { sidoShort } from "@/lib/detailPages";
import { formatWon } from "@/lib/formatWon";
import { SITE_URL } from "@/lib/site";

/**
 * 건강검진 비용은 왜 병원마다 다를까. 근거(2026-12-11 확인):
 *  - 보건복지부 「건강검진 실시기준」(보건복지부고시 제2026-6호, 2026.1.7.) — 국가법령정보센터 첨부파일
 *    (flSeq=160753137) · 국민건강보험공단 게재본(lawFullContent.do?SEQ=80):
 *    별표 1 주석 "일반건강검진은 「국민건강보험법」에 따른 종별가산율 및 차등수가를 적용하지 않는다.",
 *    별표 1 검진비 예 — 노인신체기능검사 2,400원, 생활습관평가 1종 6,000원 + 1종 추가 1,500원(총 5회 12,000원),
 *      진찰 및 상담 가-1(AA154)×52.1%
 *    제12조 ①공단 전액 부담 ②의료급여는 국가·지자체 ④기준 밖 검사항목 비용 미부담,
 *    제13조 ⑤토요일·공휴일 상담료·행정비용 30% 가산 지급, 제14조 ④횟수 초과 검진비 환수
 *  - 보건복지부 「암검진 실시기준」(보건복지부고시 제2025-220호, 2026.1.1. 시행) — 국가법령정보센터 첨부파일
 *    (flSeq=161022281): 제11조 비용 부담(공단 90%·수검자 10%, 자궁경부암·대장암은 공단 전액),
 *    전처치하제 — 명시된 것 외 약제를 원하면 "전처치하제 비용은 수검자 본인이 전액 부담한다."
 *    별표 1 주석 "암검진은 … 종별가산율 및 차등수가를 적용하지 않는다."
 *  - 이 사이트 data/checkup-prices.json(README 80번) — 숫자는 lib/checkupPrices.ts로 매번 계산한다.
 *    글에 금액을 적어 두지 않는다(병원 자료가 바뀌면 어긋나므로).
 * 의학적 판단은 적지 않는다 — 어떤 검사를 더할지는 의사 상담으로 넘긴다.
 */

const SLUG = "checkup-cost-differences";
const TITLE = "건강검진 비용은 왜 병원마다 다를까 | 전국 건강검진 병원";
const DESCRIPTION =
  "국가건강검진은 고시가 값을 정해 어느 병원에서나 같고, 종합검진은 병원이 값을 정합니다. 이 사이트가 모은 병원별 기본 종합검진 금액으로 값이 달라지는 이유와 견줄 때 확인할 점을 정리했습니다.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: articlePath(SLUG) },
  openGraph: { type: "article", locale: "ko_KR", url: `${SITE_URL}${articlePath(SLUG)}`, title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const LINK = "font-bold text-[#2563eb] underline underline-offset-2 hover:text-blue-700";

export default function CheckupCostDifferencesPage() {
  const priced = pricedHospitals();
  const male = basicStat(priced, "male")!;
  const female = basicStat(priced, "female")!;
  const tiers = statsByTier(priced);
  const sedation = sedationExtra(priced).length;
  const sedationWon = sedationRange(priced);
  const biopsy = biopsyExtra(priced).length;
  const femaleHigher = priced.filter(
    ({ price: { basic } }) => basic.male && basic.female && basic.female.min > basic.male.min
  ).length;
  const discount = priced.filter((p) => p.price.discount).length;

  return (
    <ArticleLayout
      slug={SLUG}
      title="건강검진 비용은 왜 병원마다 다를까"
      subtitle="검진 전후 · 읽는 데 5분"
      crumb="검진 비용이 다른 이유"
      summary="국가건강검진은 보건복지부 고시가 항목별 값을 정하고 병원 규모에 따른 가산도 없어서 어느 지정 병원에서 받아도 같습니다. 병원마다 값이 크게 다른 것은 병원이 스스로 값을 정하는 종합검진이고, 기본 패키지에 무엇이 들었는지와 따로 붙는 비용에서 차이가 납니다."
      sections={[
        {
          id: "national",
          heading: "국가검진은 어느 병원에서나 값이 같습니다",
          body: (
            <>
              <p className={INFO_P}>
                일반건강검진과 암검진의 검진비는 보건복지부 고시(「건강검진 실시기준」, 「암검진 실시기준」)가
                검사 항목마다 정한 방식으로 계산합니다. 병원은 이렇게 계산한 값을 공단에 청구하고, 수검자가 내는
                몫도 고시가 정합니다. 어떤 항목은 금액이 바로 적혀 있고, 어떤 항목은 건강보험 수가에 정해진 비율을
                곱하는 식입니다.
              </p>
              <ArticleTable
                head={["항목(일반건강검진)", "고시에 적힌 검진비"]}
                nowrapCols={[0]}
                rows={[
                  ["노인신체기능검사", "2,400원"],
                  ["생활습관평가", "기본 1종 6,000원, 1종 더할 때마다 1,500원(5종 모두 12,000원)"],
                  ["진찰 및 상담", "건강보험 수가 항목(가-1)의 52.1%"],
                ]}
              />
              <p className={INFO_P}>
                이 금액은 수검자가 내는 돈이 아니라 공단이 검진기관에 주는 검진비입니다. 건강보험 진료비에는 기관
                종류별 가산(종별가산율)이 있는데, 두 고시는 일반건강검진과 암검진에{" "}
                <strong className="font-semibold text-slate-900">
                  종별가산율과 차등수가를 적용하지 않는다
                </strong>
                고 적고 있습니다. 상급종합병원에서 받든 동네 검진기관에서 받든 같은 국가검진 항목이면 검진비가
                같다는 뜻입니다.
              </p>
              <ArticleTable
                head={["구분", "누가 내나"]}
                nowrapCols={[0]}
                rows={[
                  ["일반건강검진", "건강보험 가입자·피부양자는 공단이 전액 부담(본인 부담 없음). 의료급여수급권자는 국가와 지방자치단체가 부담"],
                  ["암검진", "공단 90%, 본인 10%가 기본. 자궁경부암·대장암 검진비는 공단이 전액 부담. 보험료 기준 지원 대상과 의료급여수급권자는 본인 부담 없음"],
                  ["토요일·공휴일 검진", "공단이 검진기관에 상담료·행정비용의 30%를 더해 줄 수 있게 정해져 있음(「건강검진 실시기준」 제13조, 「암검진 실시기준」 제12조)"],
                ]}
              />
              <p className={INFO_P}>
                암 종류별로 본인 부담이 어떻게 다른지는{" "}
                <ArticleLink slug="six-cancer-screenings">6대 암검진 한눈에 보기</ArticleLink>에 표로
                정리했습니다.
              </p>
            </>
          ),
        },
        {
          id: "comprehensive",
          heading: "공단이 내지 않는 비용은 병원이 값을 정합니다",
          body: (
            <>
              <p className={INFO_P}>
                「건강검진 실시기준」 제12조는 고시가 정한 검사 항목이 아니거나, 정한 검사 방법을 따르지 않은
                비용은 공단 등이 부담하지 않는다고 적고 있습니다. 국가검진과 종합검진의 값이 갈리는 지점이
                여기입니다.
              </p>
              <ul className={INFO_LIST}>
                <li>
                  <strong className="font-semibold text-slate-900">고시가 정한 항목·방법</strong>: 값이 고시로 정해지고,
                  공단(암검진은 공단과 본인)이 냅니다.
                </li>
                <li>
                  <strong className="font-semibold text-slate-900">그 밖의 검사</strong>: 공단이 내지 않으므로 병원이
                  값을 정하고, 받는 사람이 냅니다. 종합검진 패키지가 여기에 속합니다.
                </li>
                <li>
                  <strong className="font-semibold text-slate-900">국가검진 안에서 고른 다른 방식</strong>: 예를 들어
                  「암검진 실시기준」은 대장내시경 전에 정해진 장정결제 대신 다른 약을 원하면 그 비용은 본인이 전액
                  낸다고 정하고 있습니다. 국가검진을 받더라도 정해진 방식 밖을 고르면 그만큼은 본인 부담이 됩니다.
                </li>
              </ul>
              <p className={INFO_P}>
                그래서 같은 날 같은 병원에서 받아도, 영수증에는 공단 기준으로 계산된 부분과 병원이 정한 부분이 함께
                있을 수 있습니다. 예약할 때 어느 검사가 어느 쪽인지 물어보면 나중에 놀랄 일이 줄어듭니다.
              </p>
            </>
          ),
        },
        {
          id: "reasons",
          heading: "종합검진 금액, 이 사이트 자료로 보면",
          body: (
            <>
              <p className={INFO_P}>
                {`이 사이트가 병원마다 기본 종합검진 패키지 하나씩을 골라 견준 결과입니다(남성 금액 기준 ${male.n}곳, 중앙값 남성 ${formatWon(male.median)} · 여성 ${formatWon(female.median)}).`}
              </p>
              <ul className={INFO_LIST}>
                <li>{`금액 폭: 남성 기준 ${formatWon(male.low)}에서 ${formatWon(male.high)}까지`}</li>
                <li>
                  {`등급별 중앙값(남성): ${tiers.map((t) => `${t.tier} ${formatWon(t.male.median)}`).join(" · ")}`}
                </li>
                <li>{`여성 금액이 남성보다 높은 곳: ${femaleHigher}곳`}</li>
                <li>
                  {`수면내시경 비용을 따로 받는다고 안내한 곳: ${sedation}곳`}
                  {sedationWon && ` (금액을 적은 ${sedationWon.n}곳은 ${formatWon(sedationWon.low)}~${formatWon(sedationWon.high)})`}
                  {`, 조직검사 비용이 별도인 곳: ${biopsy}곳`}
                </li>
              </ul>
              <p className={INFO_P}>
                병원별 금액과 등급별 표, 금액을 모은 기준은{" "}
                <Link href="/cost" className={LINK}>
                  지역별 검진 비용
                </Link>
                에 자세히 있습니다. 같은 “기본 패키지”라는 이름이어도 들어 있는 검사가 달라서, 금액만으로는
                비교하기 어렵습니다.
              </p>
              <p className={INFO_P}>
                <strong className="font-semibold text-slate-900">할인 금액은 따로 보세요.</strong>{" "}
                {`정가 옆에 할인 금액을 함께 안내하는 병원도 있습니다(이 사이트 자료에서 ${discount}곳).`} 이
                사이트는 정가로만 견주었고, 정가 없이 할인 금액만 있는 곳은 비교에서 뺐습니다. 직접 견줄 때도 두
                병원의 금액이 둘 다 정가인지, 하나는 기간이 정해진 할인인지 먼저 맞춰야 공정한 비교가 됩니다.
              </p>
            </>
          ),
        },
        {
          id: "compare",
          heading: "두 병원을 견줄 때 확인할 것",
          body: (
            <>
              <p className={INFO_P}>예약 전화를 걸기 전에 아래 순서로 메모해 두면 비교가 쉬워집니다.</p>
              <ArticleSteps
                steps={[
                  "올해 국가건강검진 대상인지부터 확인합니다. 대상이면 국가검진 항목은 어느 병원에서나 값이 같으니, 비교할 것은 그 위에 더하는 검사뿐입니다.",
                  "두 패키지의 검사 목록을 나란히 적고, 위내시경·대장내시경·초음파·CT처럼 비용이 큰 검사가 어느 쪽에 들었는지 표시합니다.",
                  "국가검진과 겹치는 검사가 패키지에 들어 있는지, 겹치면 그 부분은 공단 기준으로 처리되는지 묻습니다.",
                  "수면내시경, 조직검사, 용종 제거처럼 검사 중에 더해질 수 있는 비용과 그 금액을 묻습니다.",
                  "적힌 금액이 정가인지 할인가인지, 언제 정한 금액인지 확인합니다.",
                  "결과 상담을 언제, 어떻게 받는지도 함께 물어봅니다. 값이 비슷하면 이런 차이로 고를 수 있습니다.",
                ]}
              />
              <p className={INFO_P}>
                어떤 검사를 더 받을지는 나이, 가족력, 지금의 건강 상태에 따라 다릅니다. 금액만 보고 고르기
                전에 의사와 상담하세요.
              </p>
            </>
          ),
        },
        {
          id: "together",
          heading: "국가검진과 함께 받는다면",
          body: (
            <>
              <ul className={INFO_LIST}>
                <li>
                  국가검진 대상인 해에는 국가검진 항목은 공단 기준대로, 더한 검사만 본인 비용으로 받는 방식이
                  있습니다. 병원마다 처리 방법이 달라 예약할 때 확인해야 합니다. 차이는{" "}
                  <ArticleLink slug="national-vs-comprehensive">국가검진과 종합검진은 무엇이 다를까</ArticleLink>
                  에 정리했습니다.
                </li>
                <li>
                  고시는 정해진 횟수보다 국가검진을 더 받으면 공단이 그 검진비를 받은 사람에게서 환수할 수
                  있다고 정하고 있습니다(「건강검진 실시기준」 제14조). 회사 검진과 개인 종합검진을 따로 받을 때
                  같은 해에 국가검진 항목이 두 번 청구되지 않도록, 앞서 받은 검진이 있으면 병원에 알려 주세요.
                </li>
                <li>
                  토요일·공휴일 검진에 대한 가산은 고시상 공단이 검진기관에 주는 돈으로 정해져 있습니다. 주말에
                  종합검진 항목을 더할 때 금액이 평일과 같은지는 병원에 따로 물어보세요.
                </li>
                <li>
                  올해 대상인지는{" "}
                  <ArticleLink slug="national-checkup-eligibility">올해 내가 국가건강검진 대상일까?</ArticleLink>
                  에서 먼저 확인할 수 있습니다.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "by-region",
          heading: "지역별 금액 보기",
          body: (
            <>
              <p className={INFO_P}>
                견줄 병원이 3곳 이상인 시·도는 따로 비용 페이지가 있습니다. 병원마다 기본 패키지 금액과 따로
                붙는 비용, 금액 기준일을 볼 수 있습니다.
              </p>
              <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-1.5 p-0 text-[15px] sm:grid-cols-3">
                {costSidos().map((sido) => (
                  <li key={sido}>
                    <Link href={costPath(sido)} className="font-semibold text-[#2563eb] hover:underline">
                      {sidoShort(sido)}
                    </Link>
                    <span className="ml-1.5 text-[13px] text-slate-500">{`${pricedHospitals(sido).length}곳`}</span>
                  </li>
                ))}
              </ul>
              <p className={INFO_P}>
                금액은 병원 사정에 따라 바뀔 수 있습니다. 예약 전에 병원에 한 번 더 확인하세요.
              </p>
            </>
          ),
        },
      ]}
      sources="보건복지부 「건강검진 실시기준」(보건복지부고시 제2026-6호), 보건복지부 「암검진 실시기준」(보건복지부고시 제2025-220호), 이 사이트가 모은 병원별 종합검진 금액(지역별 검진 비용)"
      checkedAt="2026년 12월 11일"
    />
  );
}
