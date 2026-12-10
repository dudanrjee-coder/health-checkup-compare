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
  "discount", "source",
];

/** 이 날짜보다 먼저 정해진 금액은 쓰지 않는다(정리한 날 2026-12-10의 3년 전). 다시 정리할 때 함께 옮긴다 */
const OLDEST_PRICE_DATE = "2023-12-10";

/** 기본 패키지보다 낮은 금액을 쓰지 않은 이유 */
const LOWER_WHY = [
  "blood", "young", "women", "couple", "organ", // 일반 종합검진이 아닌 패키지
  "national", "addon", // 공단검진에 이어 받거나 항목을 더하는 방식
  "unit", // 개별 검사 단가
  "notice", // 프로그램 페이지와 다른 안내에 적힌 금액
  "unclear", // 종합검진인지, 누구용인지, 무엇이 들었는지 확인되지 않음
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

/**
 * note에서 **검진 금액을 어디서 봤는지** 적은 문장이 병원의 현재 홈페이지가 아닌 곳을 가리키는지 본다.
 * 저장된 옛 화면(웨이백·스냅샷)과 심사평가원 고지 화면이 대상이다(README 5번·80번).
 */
const ARCHIVE = /웨이백|Wayback|스냅샷|web\.archive|검색 스니펫|검색 요약 기반|캐시된 (?:화면|페이지)/;
function weakPriceSource(note) {
  const sentences = (note ?? "").split(/(?<=다\.)\s+|\n+/);
  for (const t of sentences) {
    if (ARCHIVE.test(t) && !/국민건강보험공단/.test(t)) return t;
    if (/심사평가원[^.]*고지 화면/.test(t) && /priceRange에 넣었다/.test(t)) return t;
  }
  return null;
}

/** 근거 문장을 어느 필드에서 옮겼는지 확인하고, 글자 그대로 있는지 본다 */
const SOURCES = ["priceRange", "publicNote", "note"];
function checkQuote(h, label, q) {
  if (!q?.quote) return fail(h.id, `${label} 근거가 없습니다`);
  if (!SOURCES.includes(q.source)) return fail(h.id, `${label} source가 잘못됐습니다: ${q.source}`);
  if (!(h[q.source] ?? "").includes(q.quote))
    fail(h.id, `${label} 근거가 ${q.source}에 글자 그대로 없습니다: ${q.quote}`);
  if (WEAK.test(q.quote)) fail(h.id, `${label} 근거의 출처가 병원 자료가 아닙니다: ${q.quote}`);
}

/** 남·여 금액이 인용문에서 그대로 나오는지 */
function checkPackage(id, label, pkg, source) {
  if (pkg.nameQuote && !(byId.get(id).publicNote ?? "").includes(pkg.nameQuote))
    fail(id, `${label} nameQuote가 publicNote에 없습니다: ${pkg.nameQuote}`);
  const { name, male, female, quote, nameQuote } = pkg;
  if (typeof quote !== "string" || !quote) return fail(id, `${label} quote가 없습니다`);
  if (!source.includes(quote)) fail(id, `${label} quote가 priceRange에 글자 그대로 없습니다: ${quote}`);
  if (WEAK.test(quote)) fail(id, `${label} quote의 출처가 병원 자료가 아닙니다`);
  if (name !== null) {
    if (typeof name !== "string" || !name.trim()) fail(id, `${label} name이 비어 있습니다`);
    else
      for (const word of name.split(/\s+/))
        if (word !== "/" && !quote.includes(word) && !(nameQuote ?? "").includes(word)) fail(id, `${label} name의 "${word}"가 quote에 없습니다`);
  }
  if (!male && !female) return fail(id, `${label} 남·여 금액이 모두 비었습니다`);

  const found = amountsIn(quote);
  // "45세 이하는 각 5만원 차감"처럼 빼는 금액이 적혀 있으면 낮은 쪽은 뺀 값이다
  const cut = pkg.deduct ?? 0;
  if (cut && !found.some((a) => a.won === cut)) fail(id, `${label} 빼는 금액 ${cut}원이 quote에 없습니다`);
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
      const target = cut && won === range.min ? won + cut : won;
      const hits = found.filter((a) => a.won === target);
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
  const weak = weakPriceSource(h.note);
  if (weak) fail(p.id, `검진 금액의 출처가 병원의 현재 홈페이지가 아닙니다: ${weak.slice(0, 90)}`);

  // 할인: 원문에 정가와 할인가가 같이 있으면 정가를 써야 한다
  const list = source.match(/정가 ([\d.]+)만원/g);
  if (list && !p.discount) fail(p.id, "정가가 따로 적혀 있는데 discount 표시가 없습니다");
  if (/할인율을 적용한/.test(source)) fail(p.id, "할인 금액만 있는 병원은 비교에 넣지 않습니다");
  const listInQuote = p.basic.quote.match(/정가 ([\d.]+)만원/);
  if (listInQuote && p.basic.male && p.basic.male.min !== Math.round(Number(listInQuote[1]) * 10000))
    fail(p.id, "기본 금액이 정가와 다릅니다");

  if (p.sedation) {
    const s = p.sedation;
    if (!["extra", "included"].includes(s.kind)) fail(p.id, `sedation.kind가 잘못됐습니다: ${s.kind}`);
    checkQuote(h, "수면 비용", s);
    if (s.min !== undefined)
      for (const won of [s.min, s.max])
        if (!amountsIn(s.quote ?? "").some((a) => a.won === won))
          fail(p.id, `수면 비용 ${won}원을 근거에서 읽을 수 없습니다: ${s.quote}`);
  }
  if (p.biopsy) checkQuote(h, "조직검사 비용", p.biopsy);
  if (p.otherNotice) checkQuote(h, "다른 안내", p.otherNotice);
  if (p.priceDate) {
    checkQuote(h, "금액 기준일", p.priceDate);
    const { date, quote } = p.priceDate;
    if (!/^\d{4}(-\d{2}){0,2}$/.test(date)) fail(p.id, `금액 기준일 형식이 잘못됐습니다: ${date}`);
    else {
      if (date < OLDEST_PRICE_DATE.slice(0, date.length)) fail(p.id, `금액 기준일이 3년보다 오래됐습니다: ${date}`);
      const digits = (t) => (t.match(/\d+/g) ?? []).map(Number);
      if (!digits(date).every((n) => digits(quote ?? "").includes(n)))
        fail(p.id, `금액 기준일 ${date}을 근거에서 읽을 수 없습니다: ${quote}`);
    }
  }

  // 카드에 적는 말: 근거가 원문에 있고, 문장 속 숫자가 전부 근거에 있어야 한다
  for (const n of p.notes ?? []) {
    if (!["basic", "top", "other"].includes(n.to)) fail(p.id, `notes.to가 잘못됐습니다: ${n.to}`);
    if (n.to === "top" && !p.top) fail(p.id, `상위 패키지가 없는데 설명이 있습니다: ${n.text}`);
    checkQuote(h, "설명", n);
    if (/추천|저렴|최저가|최고/.test(n.text)) fail(p.id, `쓰지 않는 말이 들어 있습니다: ${n.text}`);
    const known = new Set(amountsIn(n.quote ?? "").map((a) => a.won));
    for (const a of amountsIn(n.text)) if (!known.has(a.won)) fail(p.id, `설명의 ${a.won}원이 근거에 없습니다: ${n.text}`);
  }

  // 기본보다 낮은 10만원 이상 금액은 전부 왜 쓰지 않았는지 적혀 있어야 한다
  const floor = Math.min(...[p.basic.male, p.basic.female].filter(Boolean).map((r) => r.min));
  const spans = [...(p.lower ?? []), ...(p.sedation ? [{ ...p.sedation, why: "unit" }] : [])].flatMap((l) => {
    if (!LOWER_WHY.includes(l.why)) fail(p.id, `lower.why가 잘못됐습니다: ${l.why}`);
    const at = source.indexOf(l.quote);
    if (at < 0 && l.source !== "publicNote" && l.source !== "note") fail(p.id, `lower 구절이 priceRange에 없습니다: ${l.quote}`);
    return at < 0 ? [] : [[at, at + l.quote.length]];
  });
  for (const pkg of [p.basic, p.top].filter(Boolean)) {
    const at = source.indexOf(pkg.quote);
    spans.push([at, at + pkg.quote.length]);
  }
  for (const a of amountsIn(source))
    if (a.won >= 100000 && a.won < floor && !spans.some(([from, to]) => a.at >= from && a.at < to))
      fail(p.id, `기본(${floor}원)보다 낮은 ${a.won}원을 쓰지 않은 이유가 없습니다: …${source.slice(Math.max(0, a.at - 20), a.end)}`);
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
