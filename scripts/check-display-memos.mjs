/**
 * data/display-memos.json(화면에서 숨길 조사 메모 목록)이 hospitals.json과 맞는지 확인한다.
 * 실행: node scripts/check-display-memos.mjs   (읽기만 한다. README 81번)
 *
 * - 목록의 구절이 그 병원 값에 **정확히 한 번** 있어야 한다. 값이 바뀌어 구절이 사라지면
 *   화면에서 숨기던 것이 조용히 풀리므로 여기서 알려 준다.
 * - 숨긴 뒤에도 조사 메모로 보이는 말이 남아 있으면 목록에 넣을지 사람이 보도록 출력한다.
 */
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const hospitals = read("data/hospitals.json");
const memos = read("data/display-memos.json");
const byId = new Map(hospitals.map((h) => [h.id, h]));

/** 방문자에게 하는 말일 수 없는 표현만. 나오면 무조건 지우라는 뜻이 아니라 읽어 보라는 뜻이다. */
const SUSPECT =
  /이번에 찾|안 찾아본|기존에 적|이전에 적|판별된다|판단된다|채운다|비운다|를 쓴다\.|등록하며|기등록|이미 등록|근거로 (쓰|했)|브라우저로|메타 ?(태그|설명)|라이브로|hospInfo|geocode|미열람|큐 \d|확인하지 못|확인 못|미확인|추정|note 참고|bookingUrl|tier=/;

let errors = 0;
let cutCount = 0;
for (const field of ["reservationMethod", "publicNote"]) {
  const left = new Map(hospitals.map((h) => [h.id, h[field] ?? ""]));
  for (const [id, cuts] of Object.entries(memos[field])) {
    if (!byId.has(id)) {
      console.error(`!! ${field}: 없는 병원 id ${id}`);
      errors += 1;
      continue;
    }
    for (const cut of cuts) {
      const text = left.get(id);
      const count = text.split(cut).length - 1;
      if (count !== 1) {
        console.error(`!! ${field} ${id}: ${count}번 나옴 — ${cut}`);
        errors += 1;
        continue;
      }
      left.set(id, text.replace(cut, ""));
      cutCount += 1;
    }
  }
  for (const [id, text] of left) {
    const hit = text.match(SUSPECT);
    if (hit) console.log(`?  ${field} ${id}: "${hit[0]}" — …${text.slice(Math.max(0, hit.index - 40), hit.index + 40).replace(/\s+/g, " ")}…`);
  }
}
console.log(`숨긴 구절 ${cutCount}개, 어긋남 ${errors}건`);
process.exit(errors ? 1 : 0);
