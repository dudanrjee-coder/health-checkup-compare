// 봇은 세지 않고 사람은 그대로 세는지 시험 (node 22 이상, 실제 저장소는 건드리지 않음)
import assert from 'node:assert/strict'; import { DatabaseSync } from 'node:sqlite';
import * as visit from '../functions/api/visit.js'; import * as src from '../functions/api/src.js'; import { isBot } from '../functions/api/bot.js';
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE visitors (key TEXT PRIMARY KEY, n INTEGER NOT NULL)');
const DB = { prepare: (s) => { const p = db.prepare(s); return { bind: (...a) => () => ({ results: p.all(...a) }) }; }, batch: async (l) => l.map((f) => f()) };
const req = (h, cf) => ({ url: 'https://x.com/api/src?r=&u=', headers: new Headers(h), cf });
const PEOPLE = {
  크롬: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36',
  아이폰: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1',
  삼성: 'Mozilla/5.0 (Linux; Android 16; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/30.0 Chrome/140.0.0.0 Mobile Safari/537.36',
  네이버앱: 'Mozilla/5.0 (Linux; Android 16; SM-S928N; wv) AppleWebKit/537.36 Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 NAVER(inapp; search; 2000; 12.15.1)',
  카카오톡: 'Mozilla/5.0 (Linux; Android 16; SM-S928N; wv) AppleWebKit/537.36 Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 KAKAOTALK 25.9.0',
  웨일: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Whale/4.33 Safari/537.36',
  큐봇폰: 'Mozilla/5.0 (Linux; Android 14; CUBOT P80) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
};
const BOTS = {
  Ahrefs: 'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',
  구글: 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  네이버: 'Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)', 바이두: 'Mozilla/5.0 (compatible; Baiduspider/2.0)', 헤드리스: 'Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/140.0.0.0 Safari/537.36',
};
const count = visit.onRequestPost ?? visit.onRequestGet; // 어르신지원금은 POST, 건강검진병원은 GET으로 센다
const n = (k) => db.prepare('SELECT COALESCE(SUM(n),0) n FROM visitors WHERE key=?').get(k).n;
const hit = async (h, cf) => { const request = req({ 'Sec-Fetch-Site': 'same-origin', ...h }, cf); const v = await count({ request, env: { DB } }); await src.onRequestPost({ request, env: { DB } }); return v; };
let want = 0;
for (const [k, ua] of Object.entries(PEOPLE)) { await hit({ 'User-Agent': ua }); want++; assert.deepEqual([n('total'), n('src:total:direct')], [want, want], k + '은 세어야 한다'); }
for (const [k, ua] of Object.entries(BOTS)) { const v = await hit({ 'User-Agent': ua }); assert.deepEqual([n('total'), n('src:total:direct')], [want, want], k + ' 봇은 안 세야 한다'); assert.equal((await v.json()).total, want); }
await hit({}); await hit({ 'User-Agent': PEOPLE.크롬 }, { verifiedBotCategory: 'Search Engine Optimization' }); await hit({ 'User-Agent': PEOPLE.크롬, 'Sec-Fetch-Site': 'none' });
assert.equal(n('total'), want);
assert.equal(isBot(req({ 'User-Agent': PEOPLE.아이폰 }, { country: 'KR' })), false); // Sec-Fetch-Site가 없는 옛 브라우저는 사람으로 센다
console.log('봇 거르기 시험 통과: 사람', want, '모두 셈, 봇', Object.keys(BOTS).length + 3, '모두 안 셈');
