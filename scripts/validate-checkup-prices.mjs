/**
 * data/checkup-prices.json 검증 (README 80번).
 *
 *   node scripts/validate-checkup-prices.mjs
 *
 * 하나라도 어긋나면 어떤 병원이 왜 걸렸는지 찍고 종료 코드 1로 끝난다.
 * hospitals.json의 priceRange가 바뀌면 sourceHash가 달라져 여기서 걸리므로,
 * 그 병원을 다시 읽고 분류를 고친 뒤 `--hash <id>`로 새 값을 얻어 넣는다.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

const hospitals = JSON.parse(read("data/hospitals.json"));
const prices = JSON.parse(read("data/checkup-prices.json"));
const byId = new Map(hospitals.map((h) => [h.id, h]));

export const hashOf = (text) => createHash("sha256").update(text).digest("hex").slice(0, 12);

if (process.argv[2] === "--hash") {
  const h = byId.get(process.argv[3]);
  if (!h?.priceRange) {
    console.error("priceRange가 있는 병원 id를 적어 주세요.");
    process.exit(1);
  }
  console.log(hashOf(h.priceRange));
  process.exit(0);
}

const REASON_CODES = [
  "notPublished", "noBasic", "publicOnly", "partial", "special", "ambiguous", "event", "outdated",
];

/**
 * 인용문 속 금액을 전부 원 단위로 읽는다. 바로 앞에 나온 남/여 표시도 함께 준다.
 * 읽는 꼴: 52만원 · 43.2만원 · 47만 3천원 · 375만5천원 · 45만7,380원 · 1,500만원 ·
 *          500,000원 · 74~87만원 · 35/45만 · 200·300·400만원
 */
function amountsIn(quote) {
  const out = [];
  const sexMarks = [...quote.matchAll(/남녀|남·여|남\/여|남|여/g)].map((m) => ({
    at: m.index,
    sex: m[0].length > 1 ? "both" : m[0],
  }));
  const sexAt = (i) => {
    let s = null;
    for (const m of sexMarks) if (m.at < i) s = m.sex;
    return s;
  };
  const push = (won, at, end) => out.push({ won: Math.round(won), sex: sexAt(at), at, end });
  const num = (s) => Number(s.replace(/,/g, ""));

  const MAN = /(\d[\d,]*(?:\.\d+)?)\s*만(?:\s*(\d)\s*천|\s*(\d,\d{3}))?\s*원?/g;
  for (const m of quote.matchAll(MAN)) {
    const won = num(m[1]) * 10000 + (m[2] ? Number(m[2]) * 1000 : 0) + (m[3] ? num(m[3]) : 0);
    const end = m.index + m[0].length;
    // "74~87만원"처럼 "만"을 뒤 숫자와 같이 쓰는 앞 숫자들. "35/45만"은 남/여 순서다.
    const chain = quote.slice(0, m.index).match(/((?:\d[\d,]*(?:\.\d+)?[~·/])+)$/);
    if (chain) {
      const parts = chain[1].split(/[~·/]/).filter(Boolean);
      const at = m.index - chain[1].length;
      const slash = chain[1].endsWith("/") && parts.length === 1;
      if (slash) {
        out.push({ won: Math.round(num(parts[0]) * 10000), sex: "남", at, end });
        out.push({ won: Math.round(won), sex: "여", at: m.index, end });
        continue;
      }
      for (const p of parts) push(num(p) * 10000, at, end);
    }
    push(won, m.index, end);
  }
  for (const m of quote.matchAll(/(?<![\d,만])(\d{1,3}(?:,\d{3})+)\s*원/g)) {
    push(num(m[1]), m.index, m.index + m[0].length);
  }
  return out.sort((a, b) => a.at - b.at);
}

const errors = [];
const fail = (id, msg) => errors.push(`${id}: ${msg}`);

// 병원 자료가 아닌 출처 — 화면과 같은 기준을 쓰려고 lib/publicField.ts에서 읽어 온다
const weakSrc = read("lib/publicField.ts").match(/const WEAK_SOURCE = \/(.+)\/;/);
if (!weakSrc) fail("-", "lib/publicField.ts에서 WEAK_SOURCE를 찾지 못했습니다");
const WEAK = weakSrc ? new RegExp(weakSrc[1]) : /$^/;

/** 남·여 금액이 인용문에서 그대로 나오는지 */
function checkPackage(id, label, pkg, source) {
  const { name, male, female, quote } = pkg;
  if (typeof quote !== "string" || !quote) return fail(id, `${label} quote가 없습니다`);
  if (!source.includes(quote)) fail(id, `${label} quote가 priceRange에 글자 그대로 없습니다: ${quote}`);
  if (WEAK.test(quote)) fail(id, `${label} quote의 출처가 병원 자료가 아닙니다`);
  if (name !== null) {
    if (typeof name !== "string" || !name.trim()) fail(id, `${label} name이 비어 있습니다`);
    else
      for (const word of name.split(/\s+/))
        if (word !== "/" && !quote.includes(word)) fail(id, `${label} name의 "${word}"가 quote에 없습니다`);
  }
  if (!male && !female) return fail(id, `${label} 남·여 금액이 모두 비었습니다`);

  const found = amountsIn(quote);
  const same = male && female && male.min === female.min && male.max === female.max;
  for (const [sex, range] of [["남", male], ["여", female]]) {
    if (range === null) continue;
    if (!Number.isInteger(range?.min) || !Number.isInteger(range?.max)) {
      fail(id, `${label} ${sex} 금액은 {min,max} 정수여야 합니다`);
      continue;
    }
    if (range.min > range.max) fail(id, `${label} ${sex} min이 max보다 큽니다`);
    if (range.min < 10000 || range.max > 20000000) fail(id, `${label} ${sex} 금액이 상식 밖입니다: ${range.min}`);
    for (const won of new Set([range.min, range.max])) {
      const hits = found.filter((a) => a.won === won);
      if (hits.length === 0) fail(id, `${label} ${sex} ${won}원을 quote에서 읽을 수 없습니다: ${quote}`);
      else if (!same) {
        const other = sex === "남" ? "여" : "남";
        if (hits.every((a) => a.sex === other))
          fail(id, `${label} ${sex} ${won}원이 quote에서는 ${other} 금액입니다: ${quote}`);
      }
    }
  }
  // 남·여를 같은 금액으로 적었는데 인용문에 남/여 금액이 따로 있으면 다시 본다
  if (same) {
    const split = found.filter((a) => a.sex === "남").length && found.filter((a) => a.sex === "여").length;
    if (split && !found.some((a) => a.won === male.min && a.sex === "여"))
      fail(id, `${label} quote에 남·여 금액이 따로 있는데 같은 금액으로 적혀 있습니다: ${quote}`);
  }
}

const seen = new Set();
for (const p of prices) {
  const h = byId.get(p.id);
  if (!h) { fail(p.id, "hospitals.json에 없는 id입니다"); continue; }
  if (seen.has(p.id)) fail(p.id, "두 번 들어 있습니다");
  seen.add(p.id);
  const source = h.priceRange ?? "";
  if (!source.trim()) { fail(p.id, "priceRange가 없는 병원입니다"); continue; }
  if (p.sourceHash !== hashOf(source))
    fail(p.id, "priceRange가 분류한 뒤에 바뀌었습니다 — 다시 읽고 고친 뒤 sourceHash를 갱신하세요");

  if (p.included === false) {
    if (!REASON_CODES.includes(p.reasonCode)) fail(p.id, `모르는 reasonCode: ${p.reasonCode}`);
    if (!p.reason?.trim()) fail(p.id, "제외 이유가 없습니다");
    continue;
  }
  if (p.included !== true) { fail(p.id, "included는 true/false여야 합니다"); continue; }
  if (!p.basic) { fail(p.id, "basic이 없습니다"); continue; }
  checkPackage(p.id, "기본", p.basic, source);
  if (p.top) {
    checkPackage(p.id, "상위", p.top, source);
    for (const sex of ["male", "female"])
      if (p.top[sex] && p.basic[sex] && p.top[sex].max <= p.basic[sex].min)
        fail(p.id, `상위 패키지(${sex}) 금액이 기본보다 크지 않습니다`);
  } else if (p.top !== null) fail(p.id, "top은 객체 또는 null이어야 합니다");
  // 수면내시경 추가 금액(병원이 적어 둔 곳만)
  if (p.sedation) {
    const { min, max, quote } = p.sedation;
    if (!quote || !source.includes(quote)) fail(p.id, `수면 추가 금액 quote가 priceRange에 없습니다: ${quote}`);
    else
      for (const won of [min, max])
        if (!amountsIn(quote).some((a) => a.won === won))
          fail(p.id, `수면 추가 금액 ${won}원을 quote에서 읽을 수 없습니다: ${quote}`);
  }
  if (!Array.isArray(p.caveats)) fail(p.id, "caveats는 배열이어야 합니다");
  else
    for (const c of p.caveats) {
      if (!source.includes(c)) fail(p.id, `caveat이 priceRange에 글자 그대로 없습니다: ${c}`);
      if (WEAK.test(c)) fail(p.id, `caveat의 출처가 병원 자료가 아닙니다: ${c}`);
    }
}
for (const h of hospitals)
  if (h.priceRange?.trim() && !seen.has(h.id)) fail(h.id, "priceRange가 있는데 분류가 없습니다");

// ── 지역별 중앙값과 튀는 값 ──────────────────────────────
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const LOW = 50000;
const HIGH = 2000000;
const groups = new Map();
for (const p of prices) {
  if (!p.included || !p.basic) continue;
  const h = byId.get(p.id);
  if (!h) continue;
  const list = groups.get(h.region.sido) ?? [];
  list.push({ p, h });
  groups.set(h.region.sido, list);
}
const man = (won) => `${won / 10000}만`;
console.log("지역 | 병원 수 | 남 중앙값(최저~최고) | 여 중앙값(최저~최고)  ※ 범위 금액은 낮은 쪽");
for (const [sido, list] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
  const cells = ["male", "female"].map((sex) => {
    const xs = list.map(({ p }) => p.basic[sex]?.min).filter(Boolean);
    if (xs.length < 3) return `통계 없음(${xs.length}곳)`;
    const kept = xs.filter((x) => x >= LOW && x <= HIGH);
    if (kept.length !== xs.length)
      fail(sido, `${sex} 기본 금액에 5만원 미만 또는 200만원 초과가 있어 중앙값(${man(median(xs))})이 흔들릴 수 있습니다`);
    return `${man(median(xs))} (${man(Math.min(...xs))}~${man(Math.max(...xs))})`;
  });
  console.log(`${sido} | ${list.length} | ${cells.join(" | ")}`);
}
const edge = prices.filter(
  (p) => p.included && p.basic && [p.basic.male, p.basic.female].some((r) => r && (r.min < 200000 || r.min > 750000))
);
console.log("\n다시 눈으로 볼 값(기본 20만원 미만 또는 75만원 초과):");
for (const p of edge) console.log(`  ${p.id} — ${p.basic.quote}`);

const reasons = {};
for (const p of prices) if (!p.included) reasons[p.reasonCode] = (reasons[p.reasonCode] ?? 0) + 1;
console.log(
  `\n전체 ${prices.length}곳 · 비교 가능 ${prices.filter((p) => p.included).length}곳 · 제외 ${prices.filter((p) => !p.included).length}곳`,
  reasons
);

if (errors.length) {
  console.error(`\n오류 ${errors.length}건`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log("검증 통과");
