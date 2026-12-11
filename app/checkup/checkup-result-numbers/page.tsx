import type { Metadata } from "next";
import ArticleLayout, { ArticleLink, ArticleTable } from "@/components/ArticleLayout";
import { ArticleRegionLinks } from "@/components/ArticleRegionLinks";
import { INFO_LIST, INFO_P } from "@/components/InfoPage";
import { articlePath } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

/**
 * 검진 결과지의 혈압·혈당·콜레스테롤, 판정 기준은. 근거(2026-12-11 확인):
 *  - 보건복지부 「건강검진 실시기준」(보건복지부고시 제2026-6호, 2026.1.7.) — 국가법령정보센터 첨부파일
 *    (flSeq=160753137) · 국민건강보험공단 게재본(lawFullContent.do?SEQ=80):
 *    제6조 ④ 결과 판정기준은 별표 4
 *    별표 1 혈압 — "최소한 5분 이상 안정을 취한 후 혈압계를 이용하여 측정", "수축기압 120mmHg 이상 또는
 *      이완기압 80mmHg 이상인 경우에는 2분 이상의 간격을 둔 후 재측정"
 *    별표 1 공복혈당 — "효소법으로 측정한다(식전검사는 8시간 이상 공복을 원칙으로 한다)."
 *    별표 1 이상지질혈증 — "콜레스테롤(4종) 검사는 남성 24세 이상, 여성 40세 이상에 대하여 4년마다",
 *      "저밀도 콜레스테롤은 총콜레스테롤, 고밀도콜레스테롤, 중성지방 수치로 계산하되, 중성지방 측정값이
 *      400mg/dL 이상인 경우 실측정한다."
 *    별표 4 별첨 — 혈압 120 미만/80 미만 · 120~139/80~89 · 140 이상/90 이상, 공복혈당 100 미만 · 100~125 ·
 *      126 이상, 총콜레스테롤 200 미만 · 200~239 · 240 이상, HDL 60 이상 · 40~59 · 40 미만,
 *      중성지방 150 미만 · 150~199 · 200 이상, LDL 130 미만 · 130~159 · 160 이상
 *      (옛 판 별표 4 단독 첨부파일 flSeq=136957885에서도 같은 수치. 현행 근거는 2026-6호 전문)
 *    별표 4 별첨 LDL 주석 — "※당뇨병 동반한 경우 저밀도 C < 100*", "* 의사 판단시 수정 가능"
 *    별지 제6호 결과통보서 주석 — 혈액검사 기준 수치는 검진기관 검사 방법에 따라 다를 수 있음(기존 「결과 읽는 법」과 같은 근거)
 * 의학적 판단은 적지 않는다 — 숫자가 무엇을 뜻하는지, 치료가 필요한지는 의사 상담으로 넘긴다.
 */

const SLUG = "checkup-result-numbers";
const TITLE = "검진 결과지의 혈압·혈당·콜레스테롤, 판정 기준은? | 전국 건강검진 병원";
const DESCRIPTION =
  "국가건강검진 결과지의 혈압, 공복혈당, 총콜레스테롤·HDL·중성지방·LDL이 몇부터 정상B(경계)와 질환의심으로 판정되는지, 측정 방법과 함께 보건복지부 「건강검진 실시기준」으로 정리했습니다.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: articlePath(SLUG) },
  openGraph: { type: "article", locale: "ko_KR", url: `${SITE_URL}${articlePath(SLUG)}`, title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function CheckupResultNumbersPage() {
  return (
    <ArticleLayout
      slug={SLUG}
      title="검진 결과지의 혈압·혈당·콜레스테롤, 판정 기준은?"
      subtitle="검진 전후 · 읽는 데 5분"
      crumb="결과지 숫자 판정 기준"
      summary="국가건강검진 결과지의 숫자는 보건복지부 「건강검진 실시기준」의 판정표에 따라 정상A, 정상B(경계), 질환의심으로 나뉩니다. 예를 들어 공복혈당은 100 미만이면 정상A, 100~125면 정상B(경계), 126 이상이면 질환의심입니다. 판정이 무엇을 뜻하는지, 더 검사가 필요한지는 의사와 상담하세요."
      sections={[
        {
          id: "standard",
          heading: "이 기준은 누가 정했나요",
          body: (
            <>
              <p className={INFO_P}>
                국가 일반건강검진의 결과 판정 기준은 보건복지부 고시 「건강검진 실시기준」의 별표 4에 있습니다.
                검진기관은 이 표에 따라 항목마다 판정하고 결과통보서에 적습니다. 판정표는 국가검진 공통
                기준입니다. 다만 결과통보서에는 혈액검사의 경우 검진기관의 검사 방법에 따라 기준 수치가 조금 다를
                수 있다는 안내가 붙어 있으니, 내 결과지에 적힌 참고치를 함께 보세요.
              </p>
              <p className={INFO_P}>
                판정 구분(고혈압ㆍ당뇨병ㆍ이상지질혈증 질환의심 등)의 뜻은{" "}
                <ArticleLink slug="reading-checkup-results">검진 결과 읽는 법과 재검 안내</ArticleLink>에
                있습니다. 아래 표의 ‘질환의심’은 항목별 기준 칸입니다.
              </p>
            </>
          ),
        },
        {
          id: "blood-pressure",
          heading: "혈압",
          body: (
            <>
              <p className={INFO_P}>
                혈압은 최소 5분 이상 안정을 취한 뒤 잽니다. 처음 잰 값이 수축기 120mmHg 이상이거나 이완기
                80mmHg 이상이면 2분 이상 쉬었다가 다시 잽니다. 검진기관에 서둘러 도착했다면 측정 전에 숨을 고를
                시간을 달라고 해도 됩니다.
              </p>
              <ArticleTable
                head={["판정", "수축기(mmHg)", "이완기(mmHg)"]}
                nowrapCols={[0, 1, 2]}
                rows={[
                  ["정상A", "120 미만", "80 미만"],
                  ["정상B(경계)", "120~139", "80~89"],
                  ["질환의심", "140 이상", "90 이상"],
                ]}
              />
              <p className={INFO_P}>
                정상A는 두 숫자가 모두 기준보다 낮을 때이고, 질환의심은 수축기 140 이상이나 이완기 90 이상 가운데
                하나만 해당해도 됩니다. 검진 당일 잰 값이 높게 나왔다고 곧바로 병이 있다는 뜻은 아니니, 결과가 걱정되면
                의사와 상담하세요.
              </p>
            </>
          ),
        },
        {
          id: "glucose",
          heading: "공복혈당",
          body: (
            <>
              <p className={INFO_P}>
                공복혈당은 식전에 재는 혈액검사로, 고시는 8시간 이상 공복을 원칙으로 합니다. 검진 전날 저녁
                식사 시간을 미리 정해 두면 이 원칙을 지키기 쉽습니다. 준비 방법은{" "}
                <ArticleLink slug="checkup-preparation">검진 전날과 당일 준비사항</ArticleLink>에 있습니다.
              </p>
              <ArticleTable
                head={["판정", "공복혈당(mg/dL)"]}
                nowrapCols={[0, 1]}
                rows={[
                  ["정상A", "100 미만"],
                  ["정상B(경계)", "100~125"],
                  ["질환의심", "126 이상"],
                ]}
              />
            </>
          ),
        },
        {
          id: "cholesterol",
          heading: "콜레스테롤 4종",
          body: (
            <>
              <p className={INFO_P}>
                콜레스테롤 검사는 매번 받는 검사가 아닙니다. 고시는{" "}
                <strong className="font-semibold text-slate-900">남성 24세 이상, 여성 40세 이상이 4년마다</strong>{" "}
                받도록 정하고 있습니다. 결과지에 콜레스테롤 칸이 비어 있다면 그해가 검사 대상 연도가 아니었을 수
                있습니다.
              </p>
              <ArticleTable
                head={["항목(mg/dL)", "정상A", "정상B(경계)", "질환의심"]}
                nowrapCols={[1, 2, 3]}
                dense
                rows={[
                  ["총콜레스테롤", "200 미만", "200~239", "240 이상"],
                  ["HDL 콜레스테롤", "60 이상", "40~59", "40 미만"],
                  ["중성지방", "150 미만", "150~199", "200 이상"],
                  ["LDL 콜레스테롤", "130 미만", "130~159", "160 이상"],
                ]}
              />
              <ul className={INFO_LIST}>
                <li>
                  <strong className="font-semibold text-slate-900">HDL만 방향이 반대입니다.</strong> 다른 세 항목은 낮을수록
                  정상 쪽이지만, HDL은 60 이상이 정상A이고 40 미만이 질환의심입니다.
                </li>
                <li>
                  LDL은 따로 재지 않고 총콜레스테롤·HDL·중성지방 값으로 계산하는 것이 원칙입니다. 다만 중성지방이
                  400mg/dL 이상이면 LDL을 직접 잽니다.
                </li>
                <li>
                  판정표에는 당뇨병이 있으면 LDL을 100 미만으로 보되, 의사 판단으로 바꿀 수 있다는 주석이
                  있습니다. 다른 질환이 있거나 약을 먹고 있다면 나에게 맞는 관리 목표는 진료하는 의사와 정하세요.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "after",
          heading: "질환의심이 나왔다면",
          body: (
            <>
              <p className={INFO_P}>
                고혈압·당뇨병·이상지질혈증이 의심된다는 판정을 받으면, 공단이 안내하는 확진검사를 받을 수 있습니다.
                대상과 받는 곳, 기한은{" "}
                <ArticleLink slug="reading-checkup-results">검진 결과 읽는 법과 재검 안내</ArticleLink>의
                확진검사 부분에 정리했습니다.
              </p>
              <ul className={INFO_LIST}>
                <li>
                  판정은 검진 당일 잰 숫자를 기준표에 맞춘 것입니다. 진단과 치료가 필요한지는 의사가 다시 재고 살펴서
                  정합니다.
                </li>
                <li>
                  정상B(경계)가 나오면 식사·운동 같은 생활습관을 어떻게 바꿀지 의사와 상담해 보세요. 판정 구분의
                  뜻은 「검진 결과 읽는 법」에 있습니다.
                </li>
                <li>
                  이미 약을 먹고 있다면 결과지에 유질환자로 표시될 수 있습니다. 숫자가 기준 안에 들어도 복용 중인 약은
                  임의로 끊지 말고 의사와 상의하세요.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "notes",
          heading: "놓치기 쉬운 점",
          body: (
            <ul className={INFO_LIST}>
              <li>
                이 표는 국가건강검진의 판정 기준입니다. 병원 종합검진 결과지에 적힌 참고 범위가 이와 다르면 그 병원에
                어떤 기준을 썼는지 물어보세요.
              </li>
              <li>
                결과지의 다른 항목(간 기능, 신장 기능, 빈혈 등)도 같은 별표 4에 판정 기준이 있습니다. 이 글은
                많이 궁금해하는 혈압·혈당·콜레스테롤만 다뤘고, 다른 항목은 결과 상담 때 의사에게 물어보세요.
              </li>
              <li>
                기준은 고시가 바뀌면 달라질 수 있습니다. 이 글은 2026년 1월 개정 고시를 기준으로 했습니다.
              </li>
            </ul>
          ),
        },
        {
          id: "where",
          heading: "검진을 아직 안 받았다면",
          body: (
            <>
              <p className={INFO_P}>
                올해 대상인지는{" "}
                <ArticleLink slug="national-checkup-eligibility">올해 내가 국가건강검진 대상일까?</ArticleLink>
                에서 확인하고, 가까운 지정 검진기관은 지역별 목록에서 찾아볼 수 있습니다.
              </p>
              <ArticleRegionLinks />
            </>
          ),
        },
      ]}
      sources="보건복지부 「건강검진 실시기준」(보건복지부고시 제2026-6호) 제6조, 별표 1, 별표 4"
      checkedAt="2026년 12월 11일"
    />
  );
}
