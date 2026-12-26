import type { Metadata } from "next";
import ArticleLayout, { ArticleLink, ArticleTable } from "@/components/ArticleLayout";
import { ArticleRegionLinks } from "@/components/ArticleRegionLinks";
import { INFO_LIST, INFO_P } from "@/components/InfoPage";
import { articlePath } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

/**
 * 66세부터 받는 인지기능장애검사와 노인신체기능검사. 근거(2026-12-11 확인):
 *  - 보건복지부 「건강검진 실시기준」(보건복지부고시 제2026-6호, 2026.1.7.) — 국가법령정보센터 첨부파일
 *    (flSeq=160753137) · 국민건강보험공단 게재본(lawFullContent.do?SEQ=80):
 *    제5조 ① 일반건강검진 검사항목에 인지기능장애 검사·노인신체기능검사, ② 의료급여생애전환기검진에도 같은 항목
 *    별표 1 인지기능장애 검사 — 대상 "66세 이상(2년마다)", KDSQ-C(별지 제13호), "보호자 설문조사로 하되,
 *      동행한 보호자가 없을 경우 본인이 작성", 점수 "아니다(0점), 가끔(조금) 그렇다(1점), 자주(많이) 그렇다(2점)",
 *      결과상담은 반드시 의사, 6점 이상이면 병·의원(신경과·정신건강의학과 등) 의뢰 또는 치매안심센터(치매상담콜센터) 안내
 *    별표 1 노인신체기능검사 — 대상 "66, 70, 80세", 하지기능 "일어나서 3m 걸은 후 다시 돌아와 앉게 하는 방법",
 *      평형성 "한발로 서게 하는 방법"
 *    별표 4 별첨 판정기준 — 인지기능장애 0~5 특이소견 없음 / 6~30 인지기능 저하 의심,
 *      하지기능 10초 이내 / 11-19초 / 20초 이상, 평형성(눈 감음) 15초 이상 / 6-14초 / 5초 이내,
 *      평형성(눈 뜸) 20초 이상 / 10-19초 / 9초 이내 (별표 4 단독 첨부파일 flSeq=136957885와 대조해 같음)
 *  - 별표 2(의료급여생애전환기검진, flSeq=160922457): 인지기능장애 66세 이상(2년마다), 노인신체기능 66·70·80세
 * 의학적 판단은 적지 않는다 — 점수가 무엇을 뜻하는지는 의사 상담으로 넘긴다.
 * 2027년 변경(2026-12-26 확인): 공단 「2027년 국가건강검진 제도 개편 안내」(4insure.or.kr pstSn=2056550)와 첨부 질의응답
 */

const SLUG = "senior-function-tests";
const TITLE = "66세부터 받는 인지기능장애검사와 노인신체기능검사 | 전국 건강검진 병원";
const DESCRIPTION =
  "국가 일반건강검진에서 66세 이상이 받는 인지기능장애검사(2년마다)와 노인신체기능검사(66·70·80세)의 방법, 점수와 초 단위 판정 기준, 보호자 동행이 필요한 이유를 보건복지부 고시로 정리했습니다.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: articlePath(SLUG) },
  openGraph: { type: "article", locale: "ko_KR", url: `${SITE_URL}${articlePath(SLUG)}`, title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function SeniorFunctionTestsPage() {
  return (
    <ArticleLayout
      slug={SLUG}
      title="66세부터 받는 인지기능장애검사와 노인신체기능검사"
      subtitle="국가건강검진 · 읽는 데 4분"
      crumb="인지기능·노인신체기능검사"
      summary="국가 일반건강검진을 66세 이후에 받으면 인지기능 저하를 가려내는 설문인 인지기능장애검사(2년마다)와 넘어질 위험을 보는 노인신체기능검사(66·70·80세)가 더해집니다. 인지기능 설문은 보호자가 쓰는 것이 원칙이라, 부모님 검진에는 가족이 함께 가는 편이 좋습니다."
      sections={[
        {
          id: "who",
          heading: "누가, 언제 받나요",
          body: (
            <>
              <p className={INFO_P}>
                두 검사 모두 보건복지부 「건강검진 실시기준」이 정한{" "}
                <strong className="font-semibold text-slate-900">일반건강검진 검사 항목</strong>입니다. 따로
                신청하는 검사가 아니라, 해당 나이에 일반건강검진을 받으면 함께 받습니다.
              </p>
              <ArticleTable
                head={["검사", "대상", "무엇을 보나"]}
                nowrapCols={[0]}
                rows={[
                  ["인지기능장애검사", "66세 이상, 2년마다", "인지기능 저하 여부를 가려내는 설문(KDSQ-C)"],
                  ["노인신체기능검사", "66세, 70세, 80세", "다리 힘과 균형(낙상검사)"],
                ]}
              />
              <p className={INFO_P}>
                66세 이상 의료급여수급권자가 2026년까지 받는 의료급여생애전환기검진에도 같은 대상 기준으로 두 검사가
                들어 있습니다. 이 검진은 2027년부터 일반건강검진과 합쳐집니다. 자세한 내용은{" "}
                <ArticleLink slug="medicaid-transition-checkup">
                  의료급여 생애전환기검진, 누가 무엇을 받나
                </ArticleLink>
                에 있습니다. 올해 일반건강검진 대상인지는{" "}
                <ArticleLink slug="national-checkup-eligibility">올해 내가 국가건강검진 대상일까?</ArticleLink>
                에서 먼저 확인하세요.
              </p>
            </>
          ),
        },
        {
          id: "cognitive",
          heading: "인지기능장애검사는 어떻게 하나요",
          body: (
            <>
              <p className={INFO_P}>
                검사지는 KDSQ-C라는 인지기능장애 평가도구입니다. 피를 뽑거나 기계를 쓰지 않고, 정해진 문항에
                답하는 설문입니다. 문항마다 답에 따라 점수를 매기고 모두 더합니다.
              </p>
              <ArticleTable
                head={["답", "점수"]}
                nowrapCols={[0, 1]}
                rows={[
                  ["아니다", "0점"],
                  ["가끔(조금) 그렇다", "1점"],
                  ["자주(많이) 그렇다", "2점"],
                ]}
              />
              <p className={INFO_P}>
                고시는 이 설문을{" "}
                <strong className="font-semibold text-slate-900">보호자가 작성하는 것을 원칙</strong>으로 하고,
                함께 온 보호자가 없을 때만 본인이 쓰도록 정하고 있습니다. 부모님이 이 검사를 받는 해라면 평소
                모습을 잘 아는 가족이 동행해 설문에 답하는 것이 고시가 정한 방식에 맞습니다.
              </p>
              <p className={INFO_P}>
                결과 상담은 반드시 의사가 하도록 정해져 있습니다. 검진 당일 진찰·상담 때 점수에 대해 궁금한 점을
                물어보세요.
              </p>
            </>
          ),
        },
        {
          id: "score",
          heading: "점수는 어떻게 읽나요",
          body: (
            <>
              <ArticleTable
                head={["총점", "판정"]}
                nowrapCols={[0]}
                rows={[
                  ["0~5점", "특이소견 없음"],
                  ["6~30점", "인지기능 저하 의심"],
                ]}
              />
              <p className={INFO_P}>
                6점 이상이 나오면 검진기관은 자세한 검사와 진료를 받을 수 있는 가까운 병·의원(신경과,
                정신건강의학과 등 전문의)으로 안내하거나, 치매안심센터(또는 치매상담콜센터)에서 상담을 받도록
                안내해야 합니다.
              </p>
              <ul className={INFO_LIST}>
                <li>
                  이 설문은 더 자세히 살펴볼 사람을 가려내는 선별 단계입니다. 판정 이름도 “의심”이고, 점수만으로
                  치매 같은 병명이 정해지지는 않습니다.
                </li>
                <li>
                  반대로 5점 이하라도 최근 눈에 띄는 변화가 있다면 다음 검진을 기다리지 말고 의사와
                  상담하세요.
                </li>
                <li>
                  어떤 검사를 더 받을지, 결과가 무엇을 뜻하는지는 사람마다 다릅니다. 판단은 진료를 맡은 의사와
                  하세요. 이 글은 제도 안내이며 의학적 판단을 대신하지 않습니다.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "physical",
          heading: "노인신체기능검사는 무엇을 하나요",
          body: (
            <>
              <p className={INFO_P}>
                넘어질 위험을 미리 살피는 낙상검사로, 두 가지를 잽니다. 고시가 정한 방법은 다음과 같습니다.
              </p>
              <ul className={INFO_LIST}>
                <li>
                  <strong className="font-semibold text-slate-900">하지기능</strong>: 앉은 자리에서 일어나 3m를 걸어갔다가
                  다시 돌아와 앉기까지 걸린 시간을 잽니다.
                </li>
                <li>
                  <strong className="font-semibold text-slate-900">평형성</strong>: 한 발로 서서 얼마나 버티는지 잽니다.
                  판정표는 눈을 뜬 상태와 감은 상태를 나눠 적고 있습니다.
                </li>
              </ul>
              <ArticleTable
                head={["항목", "정상A", "정상B(경계)", "질환의심"]}
                nowrapCols={[1, 2, 3]}
                dense
                rows={[
                  ["하지기능(일어나 걷기)", "10초 이내", "11~19초", "20초 이상"],
                  ["평형성(눈 뜨고 한발서기)", "20초 이상", "10~19초", "9초 이내"],
                  ["평형성(눈 감고 한발서기)", "15초 이상", "6~14초", "5초 이내"],
                ]}
              />
              <p className={INFO_P}>
                일어나 걷기는 시간이 짧을수록, 한발서기는 오래 버틸수록 좋은 쪽으로 판정됩니다. 숫자의 방향이
                반대라 결과지를 볼 때 헷갈리기 쉽습니다. 정상B(경계)나 질환의심이 나왔을 때 어떤 운동이나 진료가
                필요한지는 검진 의사와 상담하세요. 평소 다리가 불편하거나 넘어질까 걱정된다면 검사 전에 검진기관에
                미리 말씀하세요.
              </p>
            </>
          ),
        },
        {
          id: "notes",
          heading: "놓치기 쉬운 점",
          body: (
            <ul className={INFO_LIST}>
              <li>
                노인신체기능검사는 66세, 70세, 80세에만 정해져 있습니다. 그해 검진을 놓쳤다면 다음 해 추가 등록으로
                받을 수 있는지 공단(1577-1000)에 확인하세요. 미룬 검진은{" "}
                <ArticleLink slug="missed-checkup">검진을 미뤘다면? 추가 수검 안내</ArticleLink>를 보세요.
              </li>
              <li>
                같은 시기에 받는 다른 검사도 있습니다. 66세 여성은 골밀도검사도 받습니다(
                <ArticleLink slug="bone-density-test">골밀도검사, 국가건강검진에서 언제 받나</ArticleLink>).
                고시는 생활습관평가를 40·50·60·70세에, 정신건강검사(우울증)를 연령대별로 정해 두고 있습니다(
                <ArticleLink slug="mental-health-checkup">정신건강검사 안내</ArticleLink>).
              </li>
              <li>
                결과는 결과통보서로 받습니다. 판정 구분의 뜻과 그다음 절차는{" "}
                <ArticleLink slug="reading-checkup-results">검진 결과 읽는 법과 재검 안내</ArticleLink>에
                있습니다.
              </li>
              <li>
                제도는 해마다 바뀔 수 있습니다. 2027년이라고 적은 내용을 뺀 나머지는 2026년 기준이며, 받기 전에 공단 누리집이나 검진표로 그해
                기준을 한 번 더 확인하세요.
              </li>
            </ul>
          ),
        },
        {
          id: "where",
          heading: "어디서 받을 수 있나요",
          body: (
            <>
              <p className={INFO_P}>
                두 검사는 일반건강검진 항목이라, 일반건강검진을 하는 지정 검진기관이면 함께 받습니다. 주소지와
                관계없이 전국 어디서나 받을 수 있습니다. 병원을 고르는 방법은{" "}
                <ArticleLink slug="finding-checkup-center">국가건강검진 받을 병원, 어떻게 찾고 고를까</ArticleLink>
                에 정리했고, 지역별 목록은 아래에서 볼 수 있습니다.
              </p>
              <ArticleRegionLinks />
            </>
          ),
        },
      ]}
      sources="보건복지부 「건강검진 실시기준」(보건복지부고시 제2026-6호) 제5조, 별표 1·별표 2·별표 4, 국민건강보험공단 「2027년 국가건강검진 제도 개편 안내」(2026년 12월 15일)"
      checkedAt="2026년 12월 11일(2027년에 바뀌는 점은 2026년 12월 26일)"
    />
  );
}
