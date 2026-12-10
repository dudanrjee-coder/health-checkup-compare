import memos from "@/data/display-memos.json";
import { Hospital } from "@/types/hospital";

/**
 * `hospitals.json` 값에 섞인 조사 메모를 **화면에 내보내기 직전에만** 들어낸다(README 81번).
 * `hospitals.json`은 그대로 두므로 조사 기록은 남는다.
 *
 * `lib/publicField.ts`는 표 칸의 짧은 값을 **낱말 규칙**으로 거른다. 예약 방법과 안내문은
 * "온라인 예약 경로는 없음"처럼 비슷한 말투의 쓸모 있는 문장이 많아 규칙으로 거르면 함께
 * 지워진다. 그래서 **사람이 읽고 고른 구절을 병원 id별로 적은 목록**
 * (`data/display-memos.json`)만 지운다. 무엇이 왜 안 보이는지 그 파일 하나로 검토할 수 있다.
 *
 * - `reservationMethod`: 지울 구절(글자 그대로)
 * - `publicNote`: 지울 문장(글자 그대로, 문장 단위로만)
 *
 * 목록이 값과 맞는지는 `node scripts/check-display-memos.mjs`로 확인한다.
 * **서버에서만 쓴다** — 클라이언트 컴포넌트가 가져오면 목록이 브라우저로 내려간다.
 */

const RESERVATION: Record<string, string[]> = memos.reservationMethod;
const PUBLIC_NOTE: Record<string, string[]> = memos.publicNote;

/** 예약 방법 칸에 보여 줄 글. 메모뿐이면 undefined(화면은 "병원문의") */
export function publicReservationText(
  hospital: Pick<Hospital, "id" | "reservationMethod">
): string | undefined {
  let text = hospital.reservationMethod ?? "";
  for (const cut of RESERVATION[hospital.id] ?? []) text = text.replace(cut, "");
  return text.trim() || undefined;
}

/**
 * 검진 안내 본문 문단들. 목록에 적힌 문장만 빼고 나머지는 글자 그대로다.
 * 문장이 다 빠진 문단은 없어지고, 문단이 하나도 없으면 빈 배열이다(화면은 섹션을 안 그린다).
 */
export function publicNoteParagraphs(
  hospital: Pick<Hospital, "id" | "publicNote">
): string[] {
  let text = hospital.publicNote ?? "";
  for (const sentence of PUBLIC_NOTE[hospital.id] ?? []) {
    const at = text.indexOf(sentence);
    if (at === -1) continue;
    // 문장과 바로 뒤 빈칸만 들어낸다. 문단 구분(줄바꿈)은 남긴다.
    const rest = text.slice(at + sentence.length).replace(/^[ \t]+/, "");
    text = text.slice(0, at) + rest;
  }
  return text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean);
}
