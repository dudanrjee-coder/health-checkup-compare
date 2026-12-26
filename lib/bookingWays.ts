/**
 * 병원 상세 쪽 「예약 전 체크리스트」 맨 위의 예약 방식 표시(2026-12-26).
 *
 * 이미 화면에 나가는 값(예약 버튼의 bookingUrl·bookingType, 예약 방법 칸의 글)에서만 고른다.
 * - 버튼이 있으면 bookingType대로, 방식이 비어 있으면 "확정 방식은 병원 확인 필요"
 * - 버튼이 없는 온라인 예약은 종류를 짐작하지 않고 "아래 예약 방법 참고"로만 적는다
 * - 전화·방문은 예약 방법 칸에 그렇게 적힌 곳만. "불가"라고 적힌 구절은 뺀다
 * - 글은 있는데 못 고르면 "아래 예약 방법 참고", 글이 없거나 "확인 필요"면 "병원 확인 필요"
 */
import { publicReservationText } from "@/lib/displayMemo";
import { onlineBookingState, reservationOnlineState } from "@/lib/noteChips";
import type { Hospital } from "@/types/hospital";

const CALLBACK_RE =
  /(상담원|상담사|담당자|코디네이터|간호사|예약팀|병원)[^/.]{0,16}(전화|연락|유선|확정)|유선 ?확정|전화로 ?확정/;
const DENIED = /불가|되지 않|미제공|미운영|중단|받지 않|하지 않|안 됨|없음|없다|확인 필요|확인하지 못/;

/** "/"·"."·"," 로 나눈 구절 가운데 하나라도 그 방식이 되는 것으로 적혔는지 */
function stated(text: string, way: RegExp): boolean {
  return text.split(/ \/ |[.。]\s|\n/).some((part) => {
    const m = way.exec(part);
    if (!m) return false;
    // 방식 이름 바로 뒤에서 부정하는 경우만 뺀다("방문 예약 불가")
    return !DENIED.test(part.slice(m.index, m.index + m[0].length + 8));
  });
}

/** 글이 복잡해 규칙으로 가르면 틀리는 병원(2026-12-26 독립 검수). 예약 방법 칸의 글을 읽고 정했다 */
const PHONE_INQUIRY = "전화 문의(예약 방법은 병원 확인 필요)";
const NO_BOOKING = "예약 없이 방문(되는 검진은 아래 ‘예약 방법’ 참고)";
const BY_HAND: Record<string, string[]> = {
  // 전화 예약은 예방접종만 된다
  "busan-busanmom-childrens-hospital": [PHONE_INQUIRY],
  // 전화 예약은 재진 진료만, 초진은 내원 접수
  "gwangju-ciel-hospital": ["아래 ‘예약 방법’ 참고"],
  // 로그인 예약은 영유아검진·진료만
  "busan-haengbokhan-childrens-hospital": [PHONE_INQUIRY],
  // "상담·예약 02-853-4600"
  "seoul-gangnam-heal-hospital": ["전화 예약"],
  "seoul-eunpyeong-yonsei-hospital": ["온라인 예약(방법은 아래 ‘예약 방법’ 참고)", "전화 예약", "방문 예약", NO_BOOKING],
  "busan-haeundae-hanmaeum-hospital": ["전화 예약", "방문 예약", "당일 검사(되는 검진은 아래 ‘예약 방법’ 참고)"],
};
/** 온라인 예약이 외래 진료와 같은 경로라 검진도 되는지 모르는 병원 */
const ONLINE_UNSURE = new Set([
  "daejeon-catholic-hospital",
  "daejeon-barunsaenggak-hospital",
  "busan-thek-busan-hospital",
]);

export function bookingWays(h: Hospital): { ways: string[]; callback: boolean } {
  const byHand = BY_HAND[h.id];
  if (byHand) return { ways: byHand, callback: false };
  const text = publicReservationText(h) ?? "";
  const ways: string[] = [];
  let callback = false;
  if (h.bookingUrl) {
    if (h.bookingType === "예약신청") {
      ways.push("온라인 예약 신청(병원이 확인한 뒤 연락해 확정)");
      callback = true;
    } else if (h.bookingType === "자율예약") {
      ways.push("온라인 예약(날짜를 골라 바로 확정)");
    } else {
      ways.push("온라인 예약(확정 방식은 병원 확인 필요)");
    }
  } else if (onlineBookingState(h) === "listed") {
    ways.push(
      ONLINE_UNSURE.has(h.id)
        ? "온라인 예약(검진도 되는지 병원 확인 필요)"
        : "온라인 예약(방법은 아래 ‘예약 방법’ 참고)"
    );
    // 버튼은 없지만 글에 "신청하면 병원이 연락해 확정"이라고 적힌 곳
    callback = h.bookingType === "예약신청" || CALLBACK_RE.test(text);
  } else if (reservationOnlineState(text) === "member") {
    ways.push("온라인 예약(회원 로그인 필요, 아래 ‘예약 방법’ 참고)");
  }
  // "전화 문의"만 적힌 곳은 전화 예약으로 보지 않는다(예약은 안 받는다고 밝힌 병원이 있다)
  if (
    stated(
      text,
      /전화 ?((상담|문의|사전) ?(·|및)? ?)?(예약|접수|신청)|전화(\([^)]*\))?(·|\/| 또는 )[^/.(]{0,16}방문 ?(예약|신청|상담 후 예약)|전화\([^)]*\)\/방문|예약제\(전화|또는 전화\([^)]*\)/
    )
  )
    ways.push("전화 예약");
  if (stated(text, /방문 ?(또는|·|및|\/) ?전화 ?(상담 ?)?예약|직접 ?방문 ?예약|방문 ?(예약|신청|상담 후 예약)|전화\([^)]*\)\/방문/)) ways.push("방문 예약");
  if (/예약 ?없이|사전예약 불필요|예약제가 아니/.test(text)) ways.push(NO_BOOKING);
  else if (stated(text, /방문 ?접수|당일 ?접수|현장 ?접수/)) ways.push("방문 접수");
  if (ways.length === 0 && !/^확인 필요/.test(text)) {
    if (/^전화 ?(문의|상담)/.test(text)) ways.push(PHONE_INQUIRY);
    else if (text) ways.push("아래 ‘예약 방법’ 참고");
  }
  return { ways: ways.length ? ways : ["병원 확인 필요"], callback };
}
