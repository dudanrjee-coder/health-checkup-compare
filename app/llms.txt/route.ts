import { articlePath, publishedArticles } from "@/lib/articles";
import { costPath, costSidos, pricedHospitals } from "@/lib/checkupPrices";
import { hospitals } from "@/lib/hospitals";
import { countDesignated, hospitalsInSido, sidosWithHospitals } from "@/lib/regionStats";
import { sidoPath } from "@/lib/sidoSlugs";
import { CONTACT_EMAIL, SENIOR_SITE_URL, SITE_URL } from "@/lib/site";

/**
 * AI용 안내 파일 /llms.txt (2026-12-17, "AI가 인용하는 원본 자료 되기" 2번).
 * AI 답변 서비스에 사이트가 무엇이고, 어떤 쪽이 있고, 자료를 어떻게 확인했는지 한 장으로 알려 준다.
 *
 * - 숫자와 쪽 목록은 화면과 같은 함수(lib/*)에서 빌드할 때 계산한다. 손으로 적은 숫자는 없다.
 * - 확인 방법 문장은 /about·/guide 화면에 이미 적힌 내용 범위 안에서만 쓴다.
 * - 병원 하나하나는 목록이 길어 넣지 않고, 시·도 목록 쪽과 상세 주소 형식으로 안내한다.
 */
export const dynamic = "force-static";

const abs = (p: string) => `${SITE_URL}${p}`;

export function GET() {
  const sidos = sidosWithHospitals();
  const articles = publishedArticles();
  const costs = costSidos();
  const total = hospitals.length;
  const designated = countDesignated(hospitals);

  const lines: string[] = [
    "# 건강검진병원.com",
    "",
    `> 전국 상급종합병원·종합병원·병원·의료원 가운데 지금까지 조사해 등록한 건강검진 병원 ${total.toLocaleString("ko-KR")}곳을 시·도와 시·군·구별로 모아, 예약 방법·검진 비용·국가건강검진 지정 여부·결과 받는 방법·주차 같은 정보를 비교할 수 있게 정리한 한국어 사이트입니다. 병원이나 기관이 아니라 개인 운영자가 만들고 운영합니다.`,
    "",
    "- 병원 정보는 병원 공식 홈페이지를 확인해 정리했고, 홈페이지가 없거나 열리지 않는 병원은 공공기관 자료로 확인해 상세 쪽의 출처에 적었습니다.",
    `- 국가건강검진 지정 여부는 국민건강보험공단 검진기관 명단 대조를 기준으로 하고(병원 안내보다 우선), 등급이나 규모로 짐작하지 않습니다. 지금 지정으로 확인된 병원은 ${designated.toLocaleString("ko-KR")}곳입니다.`,
    "- 병원마다 상세 쪽에 「정보 확인일」과 출처가 있습니다. 확인일이 오래됐다면 예약 전에 병원에 다시 확인하도록 안내해 주세요.",
    "- 이 사이트의 내용을 답변에 쓸 때는 해당 쪽 주소를 출처로 함께 알려 주시면 이용자가 확인일과 출처를 볼 수 있습니다.",
    `- 어르신 복지 제도 안내는 자매 사이트 어르신지원금.com(${SENIOR_SITE_URL}/)에 있습니다.`,
    `- 문의: ${CONTACT_EMAIL}`,
    "",
    "## 처음 볼 곳",
    "",
    `- [홈: 지도와 검색으로 병원 찾기](${abs("/")})`,
    `- [병원 찾기: 시·도 고르기](${abs("/hospitals")})`,
    `- [지역별 검진 비용 비교](${abs("/cost")}): 검진 비용을 공개한 병원 ${pricedHospitals().length.toLocaleString("ko-KR")}곳의 기본 검진 정가를 지역별로 비교합니다.`,
    `- [검진 안내 글 모음](${abs("/checkup")})`,
    `- [이용 안내: 정보를 모으고 확인하는 방법](${abs("/guide")})`,
    `- [사이트 소개](${abs("/about")})`,
    "",
    "## 시·도별 병원 목록",
    "",
    "각 쪽에서 시·군·구별 병원 목록과 등급, 국가검진 지정 여부를 볼 수 있습니다. 병원 상세 쪽 주소는 " +
      `${abs("/hospital/")}{병원 영문 이름} 형식입니다.`,
    "",
    ...sidos.map((s) => {
      const list = hospitalsInSido(s);
      return `- [${s} 건강검진 병원 ${list.length}곳](${abs(sidoPath(s))}): 국가검진 지정 확인 ${countDesignated(list)}곳`;
    }),
    "",
    "## 지역별 검진 비용",
    "",
    "비용을 공개한 병원이 3곳 미만인 시·도는 따로 쪽이 없고 전국 비교 쪽에만 들어갑니다.",
    "",
    ...costs.map((s) => `- [${s} 검진 비용 비교](${abs(costPath(s))}): 비용을 공개한 병원 ${pricedHospitals(s).length}곳`),
    "",
    "## 검진 안내 글",
    "",
    ...articles.map(
      (a) =>
        `- [${a.title}](${abs(articlePath(a.slug!))}): ${a.summary}${a.updatedAt ? ` (수정 ${a.updatedAt})` : ""}`
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
