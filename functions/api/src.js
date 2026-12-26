import { isStaff } from './staff.js';
import { isBot } from './bot.js';
/**
 * 어디서 들어왔는지 세기 (2026-12-17, "AI가 인용하는 원본 자료 되기" 4번).
 * 사이트에 처음 들어올 때 화면이 한 번 보낸다(POST ?r=앞 사이트 도메인&u=utm_source).
 * - 사람을 구분하지 않고 '갈래별 날짜별 숫자'만 남긴다. IP·쿠키·전체 주소는 저장하지 않는다.
 * - 저장은 방문 수와 같은 D1 표 visitors(key, n)에 key = "src:YYYY-MM-DD:갈래", "src:total:갈래".
 * - 운영자 기기(staff.js로 표시)와 자동 프로그램(bot.js)은 세지 않는다.
 * - 보고: GET /api/src — 운영자 기기에서만 최근 30일 갈래별 숫자를 돌려준다.
 * 갈래 목록은 두 사이트가 같다(어르신지원금·건강검진병원 저장소의 functions/api/src.js).
 */
// AI 답변 서비스: ChatGPT는 링크에 utm_source=chatgpt.com을 붙이는 경우가 많아 utm도 본다
const UTM = [
  ['chatgpt', /chatgpt|openai/],
  ['perplexity', /perplexity/],
  ['gemini', /gemini/],
  ['claude', /claude/],
  ['copilot', /copilot/],
  ['wrtn', /wrtn/],
  ['ai-other', /deepseek|grok|meta\.ai|mistral|poe\.com|you\.com|liner/],
];
const HOST = [
  ['chatgpt', /(^|\.)(chatgpt\.com|chat\.openai\.com)$/],
  ['perplexity', /(^|\.)perplexity\.ai$/],
  ['gemini', /^(gemini|bard|notebooklm|aistudio)\.google\.com$/],
  ['claude', /(^|\.)claude\.ai$/],
  ['copilot', /^(copilot\.microsoft\.com|copilot\.cloud\.microsoft|m365\.cloud\.microsoft)$/],
  ['wrtn', /(^|\.)wrtn\.(ai|io)$/],
  ['naver-ai', /^(clova-x|cue\.search)\.naver\.com$/],
  ['ai-other', /(^|\.)(deepseek\.com|grok\.com|meta\.ai|mistral\.ai|poe\.com|you\.com|phind\.com|liner\.com|getliner\.com)$/],
  // 검색: 앞에 다른 이름이 붙은 구글 주소(accounts·mail·docs 등)는 검색이 아니라 기타로 둔다
  ['google', /^(www\.)?google\.(com|co\.kr|[a-z]{2,3}(\.[a-z]{2})?)$/],
  ['naver-blog', /^(m\.)?(blog|cafe|in)\.naver\.com$/],
  ['naver', /(^|\.)naver\.(com|net)$/],
  ['daum', /(^|\.)daum\.net$/],
  ['kakao', /(^|\.)kakao\.com$/],
  ['bing', /(^|\.)bing\.com$/],
  ['sns', /(^|\.)(threads\.(net|com)|instagram\.com|facebook\.com|youtube\.com|x\.com|twitter\.com|t\.co|band\.us)$/],
  ['sister', /(^|\.)(xn--jj0bp0t0rhy0cwub5yi\.com|xn--939a1gjb379juyltje\.com)$/],
];
export const AI = ['chatgpt', 'perplexity', 'gemini', 'claude', 'copilot', 'wrtn', 'naver-ai', 'ai-other'];

export function classify(r, u) {
  const utm = String(u || '').toLowerCase().slice(0, 60);
  for (const [k, re] of UTM) if (re.test(utm)) return k;
  const host = String(r || '').toLowerCase().trim().replace(/^www\./, '').slice(0, 100);
  if (!host) return 'direct';
  for (const [k, re] of HOST) if (re.test(host)) return k;
  return 'other';
}

const ADD = 'INSERT INTO visitors (key, n) VALUES (?1, 1) ON CONFLICT(key) DO UPDATE SET n = n + 1';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

export async function onRequestPost({ request, env }) {
  if (isStaff(request) || isBot(request)) return new Response(null, { status: 204 });
  const url = new URL(request.url);
  const cat = classify(url.searchParams.get('r'), url.searchParams.get('u'));
  try {
    const sql = env.DB.prepare(ADD);
    await env.DB.batch([sql.bind(`src:${today()}:${cat}`), sql.bind(`src:total:${cat}`)]);
  } catch {
    // 저장소가 없거나 멈췄으면 조용히 넘어간다
  }
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

export async function onRequestGet({ request, env }) {
  const headers = { 'Cache-Control': 'no-store' };
  if (!isStaff(request)) return Response.json({ error: '운영자 기기에서만 볼 수 있습니다' }, { status: 403, headers });
  const days = [];
  for (let i = 0; i < 30; i++) days.push(new Date(Date.now() - i * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }));
  try {
    const { results } = await env.DB.prepare("SELECT key, n FROM visitors WHERE key LIKE 'src:%'").all();
    const byDay = {}, last30 = {}, total = {};
    for (const { key, n } of results) {
      const [, d, cat] = key.split(':');
      if (d === 'total') { total[cat] = n; continue; }
      if (!days.includes(d)) continue;
      (byDay[d] ??= {})[cat] = n;
      last30[cat] = (last30[cat] ?? 0) + n;
    }
    const aiLast30 = AI.reduce((a, k) => a + (last30[k] ?? 0), 0);
    return Response.json({ aiLast30, last30, total, byDay }, { headers });
  } catch {
    return Response.json({ error: '저장소를 읽지 못했습니다' }, { status: 500, headers });
  }
}
