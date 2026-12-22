import type { Metadata } from "next";
import { CopyEmail } from "@/components/GuideDemos";
import InfoPage, { INFO_FINE, INFO_LIST, INFO_P, InfoSection } from "@/components/InfoPage";
import { AD_PRODUCTS, AD_STATS, formatMonthlyPrice } from "@/lib/ads";
import { getHeaderStats } from "@/lib/hospitalSearch";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

/**
 * 광고·제휴 문의 페이지. 상품 이름·자리·가격·개수와 방문자 문구는 data/ads.json에서,
 * 병원 수·시·도 수·국가검진 지정 수는 홈 상단 숫자와 같은 계산(getHeaderStats)에서 읽는다.
 * 숫자를 바꿀 때 이 파일은 고치지 않는다.
 */

const TITLE = "광고 문의 | 전국 건강검진 병원";
const DESCRIPTION =
  "건강검진병원.com의 기간제 배너 광고(홈 메인·지역·검진 안내 글 아래) 자리와 가격, 게재 기준을 안내합니다.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/advertise" },
  openGraph: { type: "website", locale: "ko_KR", url: `${SITE_URL}/advertise`, title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const MAIL_HREF = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[광고 문의] 건강검진병원.com")}`;

export default function AdvertisePage() {
  const s = getHeaderStats();
  const stats = [
    { label: "비교 병원", value: `${s.totalHospitals.toLocaleString("ko-KR")}곳` },
    { label: "시·도", value: `${s.sidoCount}개` },
    { label: "국가검진 지정", value: `${s.nationalDesignatedCount.toLocaleString("ko-KR")}곳` },
  ];

  return (
    <InfoPage
      title="광고 문의"
      subtitle="건강검진병원.com에 기간제 배너 광고를 싣는 방법을 안내합니다."
    >
      <InfoSection heading="사이트 현황">
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          {stats.map((st) => (
            <li
              key={st.label}
              className="flex flex-col items-center rounded-[14px] border border-slate-200 bg-white px-2 py-3 text-center"
            >
              <span className="text-[13px] text-slate-500">{st.label}</span>
              <span className="text-lg font-extrabold text-slate-900">{st.value}</span>
            </li>
          ))}
        </ul>
        <p className={INFO_P}>{AD_STATS.visitors}</p>
      </InfoSection>

      <InfoSection heading="광고 상품">
        <div className="overflow-x-auto rounded-[14px] border border-slate-200 bg-white">
          <table className="w-full break-keep border-collapse text-left text-[14px] sm:text-[15px]">
            <thead className="bg-slate-100 text-sm text-slate-600">
              <tr>
                <th scope="col" className="px-3 py-2 font-bold sm:px-4">상품</th>
                <th scope="col" className="px-3 py-2 font-bold sm:px-4">자리</th>
                <th scope="col" className="whitespace-nowrap px-3 py-2 font-bold sm:px-4">가격</th>
                <th scope="col" className="whitespace-nowrap px-3 py-2 font-bold sm:px-4">자리 수</th>
              </tr>
            </thead>
            <tbody>
              {AD_PRODUCTS.map((p) => (
                <tr key={p.slot} className="border-t border-slate-100">
                  <th scope="row" className="px-3 py-2.5 font-bold text-slate-900 sm:px-4">{p.name}</th>
                  <td className="px-3 py-2.5 text-slate-700 sm:px-4">{p.place}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-700 sm:px-4">{formatMonthlyPrice(p.price)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-700 sm:px-4">{p.limitLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 text-[13px] text-slate-500">
          가격은 부가세 별도이며, 월 단위로 기간을 정해 싣는 광고입니다. 이미지 배너는 가로 1200×300px(4:1)을 권장합니다.
        </p>
      </InfoSection>

      <InfoSection heading="게재 기준">
        <ul className={INFO_LIST}>
          <li>고정 기간·고정 금액 광고이며, 환자 소개 1명당 수수료(알선료)는 받지 않습니다.</li>
          <li>모든 광고에는 &lsquo;광고&rsquo; 표시가 붙습니다.</li>
          <li>광고는 병원 비교 정보·검색 결과·순서에 영향을 주지 않습니다.</li>
          <li>
            의료기관 광고는 의료법(제56조 의료광고 금지 내용)을 지켜야 하며, 광고 문구와 그림은
            광고주가 책임지고 운영자가 게재 전에 검토합니다. 치료 효과 보장, 다른 병원과의
            비교·비방 등 의료법상 금지 표현은 싣지 않습니다.
          </li>
          <li>게재 여부는 운영자가 결정합니다.</li>
        </ul>
      </InfoSection>

      <InfoSection heading="문의하기">
        <p className={INFO_P}>
          원하시는 상품과 기간, 광고주(병원·업체) 이름을 적어 이메일로 보내 주세요.
        </p>
        <div className="flex flex-col gap-3 rounded-[18px] border border-slate-200 bg-white p-5">
          <CopyEmail />
          <a
            href={MAIL_HREF}
            className="inline-flex h-11 items-center justify-center self-start rounded-[10px] bg-[#2563eb] px-4 font-bold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            이메일로 문의하기
          </a>
        </div>
      </InfoSection>

      <p className={INFO_FINE}>건강검진병원.com 운영자</p>
    </InfoPage>
  );
}
