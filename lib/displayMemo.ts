import memos from "@/data/display-memos.json";
import { publicFieldText } from "@/lib/publicField";
import type { Hospital } from "@/types/hospital";

/**
 * `hospitals.json` 값에 섞인 조사 메모를 **화면에 내보내기 직전에만** 들어낸다(README 81번).
 * `hospitals.json`은 그대로 두므로 조사 기록은 남는다.
 *
 * `lib/publicField.ts`는 짧은 값을 **낱말 규칙**으로 거른다. 그 규칙으로 못 가르는 것은
 * **사람이 읽고 고른 구절을 병원 id별로 적은 목록**(`data/display-memos.json`)으로 지운다.
 * 무엇이 왜 안 보이는지 그 파일 하나로 검토할 수 있다. 구절은 모두 원문 글자 그대로다.
 *
 * - `reservationMethod`와 표 칸(`accessInfo`·`resultNotice` 등): 지울 구절
 * - `publicNote`: 지울 문장. 문장 안에 방문자에게 쓸모 있는 사실이 있으면
 *   `{ hide: 문장, keep: [남길 구절] }`로 적고, 그 구절만 그 자리에 그대로 남긴다
 *
 * 목록이 값과 맞는지는 `node scripts/check-display-memos.mjs`가 빌드 전에 확인한다.
 * **화면 컴포넌트가 직접 가져오지 않는다** — 클라이언트 컴포넌트가 가져오면 목록이
 * 브라우저로 내려간다. 상세 페이지(서버)와 `lib/clientData.ts`(빌드)만 쓴다.
 */

type Cuts = Record<string, string[] | undefined>;
type NoteMemo = string | { hide: string; keep: string[] };

const RESERVATION: Cuts = memos.reservationMethod;
const PUBLIC_NOTE: Record<string, NoteMemo[] | undefined> = memos.publicNote;

/** 조사 메모를 걷어 낸 값을 쓰는 표 칸 */
export type MemoField =
  | "accessInfo"
  | "resultNotice"
  | "mealProvided"
  | "examDuration"
  | "priceRange";

function applyCuts(value: string | undefined, cuts: string[] = []): string {
  let text = value ?? "";
  for (const cut of cuts) text = text.replace(cut, "");
  return text.trim();
}

/** 표 칸에 보여 줄 글. 목록의 구절을 빼고 나서 공통 규칙(publicFieldText)으로 거른다 */
export function publicCell(hospital: Hospital, field: MemoField): string | undefined {
  const cuts = (memos[field] as Cuts)[hospital.id];
  return publicFieldText(applyCuts(hospital[field], cuts));
}

/** 예약 방법 칸에 보여 줄 글. 메모뿐이면 undefined(목록 카드는 "병원문의", 상세는 칸 생략) */
export function publicReservationText(
  hospital: Pick<Hospital, "id" | "reservationMethod">
): string | undefined {
  return applyCuts(hospital.reservationMethod, RESERVATION[hospital.id]) || undefined;
}

/** 남긴 구절 뒤에 마침표가 없으면 붙인다. 앞뒤 문장과 이어 붙어 보이지 않게 하려는 것뿐이다 */
function asSentence(fragment: string): string {
  return /[.!?]$/.test(fragment) ? fragment : `${fragment}.`;
}

/**
 * 검진 안내 본문 문단들. 목록에 적힌 문장만 빼고(남길 구절이 있으면 그 구절로 바꾸고)
 * 나머지는 글자 그대로다. 문장이 다 빠진 문단은 없어지고, 문단이 하나도 없으면 빈 배열이다
 * (화면은 섹션을 안 그린다).
 */
export function publicNoteParagraphs(
  hospital: Pick<Hospital, "id" | "publicNote">
): string[] {
  let text = hospital.publicNote ?? "";
  for (const memo of PUBLIC_NOTE[hospital.id] ?? []) {
    const { hide, keep } = typeof memo === "string" ? { hide: memo, keep: [] } : memo;
    const at = text.indexOf(hide);
    if (at === -1) continue;
    // 문장과 바로 뒤 빈칸만 들어낸다. 문단 구분(줄바꿈)은 남긴다.
    const kept = keep.map((k) => `${asSentence(k)} `).join("");
    const rest = text.slice(at + hide.length).replace(/^[ \t]+/, "");
    text = text.slice(0, at) + kept + rest;
  }
  return text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean);
}
