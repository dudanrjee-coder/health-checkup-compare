/**
 * 자동 프로그램(봇)인지 보기 (2026-12-26). 봇은 방문 수와 들어온 길에 넣지 않는다. 막는 것이 아니라 세지만 않는다.
 * 계기: 검색 순위 조사 봇(AhrefsBot)이 화면의 스크립트까지 실행해 건강검진병원 '직접' 방문이 하루 백여 건에서 수백 건으로 부풀었다.
 * - 이름(User-Agent)에 봇 표시가 있거나 이름이 아예 없으면 봇으로 본다. 'CUBOT'은 휴대폰 상표라 뺀다.
 * - Cloudflare가 확인한 봇(cf.verifiedBotCategory)도 봇이다. 요금제에 따라 값이 없을 수 있다.
 * - 우리 화면이 아니라 다른 사이트나 주소창에서 바로 부른 것(Sec-Fetch-Site)도 세지 않는다. 이 값이 없는 옛 브라우저는 센다.
 * 사람 이름을 달고 오는 봇은 여기서 거르지 못한다.
 * 이 파일은 두 사이트가 같다(어르신지원금·건강검진병원 저장소의 functions/api/bot.js).
 */
const BOT = /(?<!cu)bot|crawl|spider|slurp|scrap|yeti|daumoa|mediapartners|google-inspectiontool|googleother|google-read-aloud|externalhit|headless|phantomjs|lighthouse|pagespeed|preview|monitor|python|curl|wget|axios|node-fetch|go-http|okhttp|libwww/i;

export function isBot(request) {
  const ua = request.headers.get('User-Agent') ?? '';
  const site = request.headers.get('Sec-Fetch-Site');
  return !ua || BOT.test(ua) || Boolean(request.cf?.verifiedBotCategory) || Boolean(site && site !== 'same-origin');
}
