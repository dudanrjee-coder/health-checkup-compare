/**
 * data/display-memos.json(화면에서 숨길 조사 메모 목록)이 hospitals.json과 맞는지 확인한다.
 * 실행: node scripts/check-display-memos.mjs   (읽기만 한다. `npm run build` 전에 저절로 돈다. README 81번)
 *
 * - 목록의 구절이 그 병원 값에 **정확히 한 번** 있어야 한다. 값이 바뀌어 구절이 사라지면
 *   화면에서 숨기던 것이 조용히 풀리므로 빌드를 멈춘다.
 * - 안내문에서 남길 구절(`keep`)은 숨긴 문장(`hide`) 안에 글자 그대로 있어야 한다.
 *   사이트가 지어낸 말이 끼어들지 못하게 하려는 것이다.
 * - `--suspects`를 붙이면 숨긴 뒤에도 조사 메모로 보이는 말을 출력한다(사람이 읽을 거리,
 *   실패로 치지 않는다).
 */
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const hospitals = read("data/hospitals.json");
const memos = read("data/display-memos.json");
const ids = new Set(hospitals.map((h) => h.id));

/** lib/displayMemo.ts가 쓰는 필드. 여기 없는 이름은 화면에서 아무 일도 하지 않으므로 오류다 */
const FIELDS = [
  "reservationMethod",
  "accessInfo",
  "resultNotice",
  "mealProvided",
  "examDuration",
  "priceRange",
  "publicNote",
];

/** 방문자에게 하는 말일 수 없는 표현만. 나오면 무조건 지우라는 뜻이 아니라 읽어 보라는 뜻이다. */
const SUSPECT =
  /이번에 찾|안 찾아본|기존에 적|이전에 적|판별된다|판단된다|채운다|비운다|를 쓴다\.|등록하며|기등록|이미 등록|근거로 (쓰|했)|브라우저로|메타 ?(태그|설명)|라이브로|hospInfo|geocode|미열람|큐 \d|확인하지 못|확인 못|미확인|추정|note 참고|bookingUrl|tier=/;
const showSuspects = process.argv.includes("--suspects");

let errors = 0;
const fail = (message) => {
  console.error(`!! ${message}`);
  errors += 1;
};
const isText = (v) => typeof v === "string" && v.trim() !== "";

for (const field of Object.keys(memos)) {
  if (!FIELDS.includes(field)) fail(`모르는 필드 ${field}`);
}

let cutCount = 0;
let keepCount = 0;
for (const field of FIELDS) {
  const left = new Map(hospitals.map((h) => [h.id, h[field] ?? ""]));
  for (const [id, entries] of Object.entries(memos[field] ?? {})) {
    if (!ids.has(id)) {
      fail(`${field}: 없는 병원 id ${id}`);
      continue;
    }
    for (const entry of entries) {
      const withKeep = field === "publicNote" && typeof entry === "object";
      const hide = withKeep ? entry.hide : entry;
      if (!isText(hide)) {
        fail(`${field} ${id}: 빈 구절`);
        continue;
      }
      const text = left.get(id);
      const count = text.split(hide).length - 1;
      if (count !== 1) {
        fail(`${field} ${id}: ${count}번 나옴 — ${hide}`);
        continue;
      }
      let kept = "";
      if (withKeep) {
        if (!Array.isArray(entry.keep) || entry.keep.length === 0) {
          fail(`${field} ${id}: keep이 비었음 — ${hide}`);
          continue;
        }
        // 원문 순서대로, 서로 겹치지 않게 들어 있어야 한다.
        let from = 0;
        for (const keep of entry.keep) {
          const at = isText(keep) ? hide.indexOf(keep, from) : -1;
          if (at === -1) fail(`${field} ${id}: 숨긴 문장에 없는 구절 — ${keep}`);
          else from = at + keep.length;
          keepCount += 1;
        }
        kept = entry.keep.join(" ");
      }
      left.set(id, text.split(hide).join(kept));
      cutCount += 1;
    }
  }
  if (!showSuspects) continue;
  for (const [id, text] of left) {
    const hit = text.match(SUSPECT);
    if (hit) console.log(`?  ${field} ${id}: "${hit[0]}" — …${text.slice(Math.max(0, hit.index - 40), hit.index + 40).replace(/\s+/g, " ")}…`);
  }
}
console.log(`숨긴 구절 ${cutCount}개, 그 안에서 남긴 구절 ${keepCount}개, 어긋남 ${errors}건`);
process.exit(errors ? 1 : 0);
