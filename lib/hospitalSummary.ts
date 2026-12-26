/**
 * 병원 상세 쪽 맨 위의 「한눈에 보기」 한 단락 (2026-12-17, "AI가 인용하는 원본 자료 되기" 3번).
 * AI 답변 서비스와 사람이 쪽 아래까지 내려가지 않고도 핵심을 한 번에 읽게 한다.
 *
 * 원칙
 * - **이 쪽(또는 검진 비용 비교 쪽)에 이미 보이는 값만** 문장으로 잇는다. 새로 지어내는 말은 없다.
 * - 모르는 값(미확인)은 문장을 통째로 뺀다.
 * - 국가검진 문장은 화면의 정해진 문장(nationalStatement)을 그대로 쓴다.
 * - 금액은 시·도 검진 비용 비교 쪽(/cost/시도)에 실제로 실린 병원만, 같은 표기(formatWonRange)로 쓴다.
 *   비교 쪽이 없는 지역(세종·제주처럼 3곳 미만)이나 비교에 넣지 않은 병원은 금액 문장이 없다.
 * - 할인 안내·다른 금액 안내·나이별 차감이 있으면 비용 쪽 카드의 「참고」 문구를 그대로 덧붙인다
 *   (요약 한 줄만 인용돼도 오해가 없게).
 * - 예약은 온라인 예약 방식(bookingType)이 정해진 경우만 말한다. 전화는 번호만 적는다.
 */
import { cardNotes, isOnCostPage, pricedHospitals } from "@/lib/checkupPrices";
import { formatWonRange } from "@/lib/formatWon";
import { nationalStatement } from "@/lib/nationalStatement";
import type { Hospital } from "@/types/hospital";

const PRICE = new Map(pricedHospitals().map((p) => [p.hospital.id, p.price]));

/** 이름 끝 글자에 받침이 있으면 "은", 없으면 "는". 한글이 아니면 "은(는)" */
function topic(name: string): string {
  const base = name.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const code = base.charCodeAt(base.length - 1);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 === 0 ? "는" : "은";
  return "은(는)";
}

export function hospitalSummary(h: Hospital): string {
  const { sido, sigungu } = h.region;
  const where = [sido, sigungu].filter(Boolean).join(" ");
  const parts: string[] = [`${h.name}${topic(h.name)} ${where}에 있는 ${h.tier}입니다.`];

  const national = nationalStatement(h);
  if (national) parts.push(`${national}.`);

  if (h.bookingUrl && h.bookingType === "자율예약") {
    parts.push("온라인에서 날짜를 골라 바로 예약할 수 있습니다.");
  } else if (h.bookingUrl && h.bookingType === "예약신청") {
    parts.push("온라인으로 예약을 신청하면 병원이 확인한 뒤 연락해 확정해 줍니다.");
  }
  if (h.phone) parts.push(`전화번호는 ${h.phone}입니다.`);

  const price = isOnCostPage(h) ? PRICE.get(h.id) : undefined;
  if (price) {
    const { male, female, name, deduct } = price.basic;
    const label = name ? `기본 패키지 「${name}」` : "기본 종합검진";
    const same = male && female && male.min === female.min && male.max === female.max;
    const amount = same
      ? formatWonRange(male)
      : [male && `남성 ${formatWonRange(male)}`, female && `여성 ${formatWonRange(female)}`]
          .filter(Boolean)
          .join(", ");
    if (amount) {
      // 비용 쪽 카드와 같은 문구: 차감·나이별 금액 설명(기본 메모), 할인·다른 금액 안내는 「참고」 줄
      const notes = cardNotes(price)
        .filter((n) => n.label === "참고" || (n.label === "기본" && ((deduct !== undefined && /차감|낮은 금액/.test(n.text)) || /\d+세\s*(미만|이하|이상|초과)/.test(n.text))))
        .map((n) => n.text);
      parts.push(
        `검진 비용 비교에 실린 ${label} 금액은 ${amount}입니다.${notes.length ? ` 참고: ${notes.join(", ")}.` : ""}`
      );
    }
  }

  if (h.verifiedAt) parts.push(`(정보 확인일 ${h.verifiedAt})`);
  return parts.join(" ");
}
