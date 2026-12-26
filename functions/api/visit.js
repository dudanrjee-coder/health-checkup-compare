import { isStaff } from "./staff.js";
import { isBot } from "./bot.js";
/**
 * 방문자 수 API — Cloudflare Pages용. `app/api/visit/route.js`와 같은 일을 한다:
 * KST 날짜 기준으로 한 사람을 하루 한 번만 세고, `hc_visited` 쿠키로 중복을 막는다.
 * 운영자 기기(`functions/api/staff.js`로 표시한 브라우저)와 자동 프로그램(`bot.js`)은 올리지 않고 읽기만 한다.
 * 저장소는 D1(바인딩 이름 `DB`)이라 비밀 키가 필요 없다. 표는 `migrations/`에 있다.
 */
const COOKIE_NAME = "hc_visited";
const UPSERT =
  "INSERT INTO visitors (key, n) VALUES (?1, 1) " +
  "ON CONFLICT(key) DO UPDATE SET n = n + 1 RETURNING n";
const SELECT = "SELECT n FROM visitors WHERE key = ?1";

function todayKST() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}

export async function onRequestGet({ request, env }) {
  const today = todayKST();
  const cookie = request.headers.get("Cookie") ?? "";
  const seen =
    isStaff(request) ||
    isBot(request) ||
    cookie.split(/;\s*/).includes(`${COOKIE_NAME}=${today}`);
  const headers = { "Cache-Control": "no-store" };

  try {
    const sql = env.DB.prepare(seen ? SELECT : UPSERT);
    const [total, day] = await env.DB.batch([sql.bind("total"), sql.bind(today)]);
    if (!seen) {
      headers["Set-Cookie"] =
        `${COOKIE_NAME}=${today}; Path=/; Max-Age=172800; SameSite=Lax`;
    }
    return Response.json(
      { total: total.results[0]?.n ?? 0, today: day.results[0]?.n ?? 0 },
      { headers }
    );
  } catch {
    // DB 미연결이면 카운트 없이 조용히 넘어간다(Vercel 쪽과 같다)
    return Response.json({ total: null, today: null }, { headers });
  }
}
