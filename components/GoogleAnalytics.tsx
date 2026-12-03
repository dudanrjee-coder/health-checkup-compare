import Script from "next/script";

/**
 * Google 애널리틱스(GA4). 측정 ID는 아래 상수 한 곳에만 있다.
 *
 * **애드센스 스크립트와 섞지 않는다.** 애드센스는 `app/layout.tsx`의 `<head>`에 평범한
 * `<script>`로 직접 들어 있어야 소유권 확인이 깨지지 않는다(CLAUDE.md). GA는 그런 제약이
 * 없으므로 이 컴포넌트로 빼고, layout에는 import 한 줄과 `<GoogleAnalytics />` 한 줄만
 * 추가한다. 애드센스 태그는 한 글자도 건드리지 않는다.
 *
 * `strategy="afterInteractive"`: 페이지가 상호작용 가능해진 뒤 불러온다. 통계 수집은
 * 첫 화면 렌더를 막을 이유가 없고, `beforeInteractive`로 두면 애드센스·지도와 초기
 * 네트워크를 다툰다.
 *
 * 루트 레이아웃에 한 번만 놓으므로 모든 페이지에서 **정확히 한 번** 로드된다.
 * 페이지 이동(클라이언트 네비게이션)마다의 조회수는 GA4 향상된 측정의
 * "브라우저 기록 이벤트 기반 페이지 변경"이 알아서 잡으므로 따로 코드를 넣지 않는다.
 */
const GA_MEASUREMENT_ID = "G-CPBPZTYGC8";

export default function GoogleAnalytics() {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
      </Script>
    </>
  );
}
