import type { Metadata } from "next";
import InfoPage, { INFO_FINE, INFO_P, InfoSection } from "@/components/InfoPage";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

/**
 * 개인정보처리방침. 2번(쿠키)은 app/api/visit/route.js의 hc_visited 쿠키
 * (값은 KST 날짜뿐, 2일 뒤 만료)와 맞춰 쓴 문장이다 — 카운터가 바뀌면 같이 고친다.
 * 5번(애널리틱스)은 components/GoogleAnalytics.tsx와 맞춰 쓴 문장이다 — 측정 도구를
 * 바꾸거나 빼면 같이 고친다.
 */

const TITLE = "개인정보처리방침 | 전국 건강검진 병원";
const DESCRIPTION =
  "건강검진병원.com이 쿠키와 접속 기록 등 방문자 정보를 어떻게 다루는지 안내합니다.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", locale: "ko_KR", url: `${SITE_URL}/privacy`, title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function PrivacyPage() {
  return (
    <InfoPage
      title="개인정보처리방침"
      subtitle="건강검진병원.com이 방문자 정보를 어떻게 다루는지 안내합니다."
    >
      <InfoSection heading="1. 수집하는 개인정보">
        <p className={INFO_P}>
          이 사이트는 회원가입이 없고, 이름·전화번호·주민등록번호 같은 개인정보를
          입력받지 않습니다.
        </p>
      </InfoSection>

      <InfoSection heading="2. 쿠키 사용">
        <p className={INFO_P}>
          방문자 수를 세기 위해 쿠키를 사용합니다. 같은 사람이 하루에 여러 번 들어와도
          한 번만 세려는 용도이며, 쿠키에는 이름이나 연락처가 담기지 않습니다. 브라우저
          설정에서 쿠키를 거부할 수 있고, 거부해도 사이트 이용에는 문제가 없습니다.
        </p>
        <p className={INFO_P}>
          또 어디를 거쳐 들어오셨는지(네이버·구글 같은 검색, ChatGPT 같은 AI 서비스, 직접 입력
          등)를 갈래별 날짜별 숫자로만 셉니다. 이때는 쿠키를 쓰지 않고, 앞 사이트의 주소 전체나
          검색어는 저장하지 않습니다. 같은 창에서 여러 번 세지 않도록, 창을 닫으면 지워지는 표시
          하나를 브라우저에 남깁니다(이름·연락처 없음).
        </p>
      </InfoSection>

      <InfoSection heading="3. 접속 기록">
        <p className={INFO_P}>
          사이트는 Cloudflare(미국 회사) 서버에서 운영됩니다. 서비스 운영 과정에서 접속 IP,
          브라우저 종류, 접속 시각 같은 기록이 Cloudflare에 자동으로 남을 수 있습니다. 또한
          지도를 보여주기 위해 OpenStreetMap 서버에서 지도 이미지를 불러오며, 이때 접속
          IP가 OpenStreetMap 측에 전달됩니다.
        </p>
      </InfoSection>

      <InfoSection heading="4. 광고">
        <p className={INFO_P}>
          이 사이트는 Google 애드센스를 사용해 광고를 게재합니다. Google을 포함한 제3자
          광고 업체는 쿠키를 사용해 방문자의 이 사이트 및 다른 사이트 방문 기록을 바탕으로
          광고를 보여줍니다. Google이 광고에 쿠키를 어떻게 쓰는지는 Google 광고 쿠키 정책(
          <a
            href="https://policies.google.com/technologies/ads?hl=ko"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2563eb] underline underline-offset-2 hover:text-blue-700"
          >
            policies.google.com/technologies/ads
          </a>
          )에서 볼 수 있습니다. 맞춤 광고는 Google 광고 설정(
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2563eb] underline underline-offset-2 hover:text-blue-700"
          >
            adssettings.google.com
          </a>
          )에서 끌 수 있습니다.
        </p>
        <p className={INFO_P}>
          첫 화면을 아주 넓은 컴퓨터 화면으로 보시면 오른쪽 여백에 쿠팡 파트너스 상품
          배너가 나옵니다. 이 배너는 쿠팡(ads-partners.coupang.com)에서 불러오며, 쿠팡이
          쿠키 같은 기술로 배너를 보거나 누른 기록을 남길 수 있습니다. 배너를 눌러 물건을
          사시면 운영자가 수수료를 받을 수 있으며, 이 사이트는 그 기록을 받지 않습니다.
          쿠팡의 처리 방식은 쿠팡 개인정보 처리방침(
          <a
            href="https://privacy.coupang.com/ko/center/coupang/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2563eb] underline underline-offset-2 hover:text-blue-700"
          >
            privacy.coupang.com
          </a>
          )을 따릅니다.
        </p>
      </InfoSection>

      <InfoSection heading="5. 방문 통계(Google 애널리틱스, Cloudflare 웹 분석)">
        <p className={INFO_P}>
          어느 페이지를 얼마나 보는지 파악해 사이트를 고쳐 나가기 위해 Google
          애널리틱스(GA4)를 사용합니다. Google 애널리틱스는 쿠키를 사용해 방문한 페이지,
          머문 시간, 접속 기기·브라우저, 어디에서 들어왔는지 같은 방문 기록을 수집합니다.
          이름·연락처처럼 개인을 직접 알아볼 수 있는 정보는 수집하지 않으며, 수집된 기록은
          방문 통계를 보는 목적으로만 씁니다. Google 애널리틱스의 수집을 원하지 않으면
          Google이 제공하는 차단 브라우저 부가기능(
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2563eb] underline underline-offset-2 hover:text-blue-700"
          >
            tools.google.com/dlpage/gaoptout
          </a>
          )을 설치하면 됩니다. 차단해도 사이트 이용에는 문제가 없습니다. Google이 이 정보를
          어떻게 사용하는지는 Google의 안내(
          <a
            href="https://policies.google.com/technologies/partner-sites?hl=ko"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2563eb] underline underline-offset-2 hover:text-blue-700"
          >
            policies.google.com/technologies/partner-sites
          </a>
          )에서 볼 수 있습니다.
        </p>
        <p className={INFO_P}>
          이와 따로, 사이트 서버 회사인 Cloudflare의 웹 분석(Cloudflare Web Analytics)도
          사용합니다. 페이지를 본 횟수, 거쳐 온 사이트, 나라, 브라우저와 기기 종류, 페이지가
          열리는 속도를 Cloudflare가 모아 통계로 보여 줍니다. 이 통계는 쿠키를 쓰지 않습니다.
          2026년 12월 10일부터 사용해 왔는데 이 안내에 빠져 있어 12월 25일에 적었습니다.
        </p>
      </InfoSection>

      <InfoSection heading="6. 제3자 제공">
        <p className={INFO_P}>운영자는 방문자 정보를 다른 곳에 팔거나 제공하지 않습니다.</p>
      </InfoSection>

      <InfoSection heading="7. 문의처">
        <p className={INFO_P}>
          개인정보 관련 문의: 건강검진병원.com 운영자 · {CONTACT_EMAIL}
        </p>
      </InfoSection>

      <p className={INFO_FINE}>시행일 2026년 10월 1일 · 개정 2026년 11월 21일(4. 광고) · 개정 2026년 12월 3일(애널리틱스 추가) · 개정 2026년 12월 17일(들어온 길 숫자 세기, 서버 Cloudflare로 바뀜) · 개정 2026년 12월 22일(4. 광고에 쿠팡 배너 추가) · 개정 2026년 12월 25일(5. 방문 통계에 Cloudflare 웹 분석 추가) · 내용이 바뀌면 이 페이지에 공지합니다.</p>
    </InfoPage>
  );
}
