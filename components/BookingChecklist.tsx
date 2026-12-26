import Link from "next/link";
import CopyQuestionsButton from "@/components/CopyQuestionsButton";
import { articlePath } from "@/lib/articles";
import { bookingWays } from "@/lib/bookingWays";
import type { Hospital } from "@/types/hospital";

/**
 * 병원 상세 쪽 「예약 전 체크리스트」 — 예약·전화 버튼 바로 아래(2026-12-26).
 *
 * 예약을 대신하지 않는 **안내**다. 글을 적는 칸을 두지 않는다(개인정보 미수집, /privacy).
 * 체크 표시는 화면에서만 눌리고 저장·전송하지 않는다(새로 열면 지워진다).
 * 약은 끊으라거나 먹으라고 하지 않고 병원에 묻게 한다 — 스스로 끊거나, 금식 중에 당뇨약을 평소대로 쓰는 것 모두 위험할 수 있다.
 */
const PREPARE = [
  { id: "id", label: "신분증", note: "검진 당일에 가져가세요." },
  {
    id: "national",
    label: "국가건강검진 대상인지",
    note: "공단 앱 ‘건강보험25시’나 1577-1000에서 미리 확인할 수 있어요.",
  },
  {
    id: "medicine",
    label: "먹는 약과 앓고 있는 병 메모",
    note: "혈압약, 당뇨약·인슐린, 피를 묽게 하는 약은 꼭 적어 두세요.",
  },
  { id: "dates", label: "원하는 날짜 2~3개", note: "평일 오전이 좋은지, 토요일도 되는지 정해 두세요." },
];

const QUESTIONS = [
  "가장 빨리 검진받을 수 있는 날짜와 시간은 언제인가요?",
  "받고 싶은 검사(위내시경, 대장내시경, 수면내시경 등)를 할 수 있나요? 미리 준비할 것은 무엇인가요?",
  "금식은 전날 몇 시부터 하나요? 먹는 약은 전날과 당일에 어떻게 해야 하나요?",
];

export default function BookingChecklist({ hospital }: { hospital: Hospital }) {
  const { ways, callback } = bookingWays(hospital);
  return (
    <section
      aria-labelledby="booking-checklist"
      className="rounded-xl border border-slate-200 bg-white px-4 py-4 text-base leading-relaxed text-slate-800"
    >
      <h2 id="booking-checklist" className="text-lg font-bold text-slate-900">
        예약 전 체크리스트
      </h2>

      <h3 className="mt-3 font-semibold text-slate-900">이 병원의 예약 방식</h3>
      <ul className="mt-1 list-disc pl-5">
        {ways.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
      {callback && (
        <p className="mt-1 text-sm text-slate-600">
          신청한 뒤 병원 담당자의 전화로 일정이 최종 확정되는 경우가 많습니다.
        </p>
      )}

      <p className="mt-1 text-sm text-slate-600">
        검진 종류에 따라 예약 방법이 다를 수 있어요. 아래 ‘검진 정보’도 함께 보세요.
      </p>

      <h3 className="mt-4 font-semibold text-slate-900">전화·신청 전에 준비할 것</h3>
      <ul role="list" className="mt-1 flex list-none flex-col p-0">
        {PREPARE.map((p) => (
          <li key={p.id}>
            <label className="flex min-h-[44px] cursor-pointer items-start gap-3 py-1.5">
              <input
                type="checkbox"
                autoComplete="off"
                className="mt-0.5 h-6 w-6 shrink-0 accent-blue-600"
              />
              <span>
                <span className="font-medium">{p.label}</span>
                <span className="block text-[15px] leading-snug text-slate-600">{p.note}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <h3 className="mt-3 font-semibold text-slate-900">병원에 전화해서 물어볼 3가지</h3>
      <ol className="mt-1 flex list-decimal flex-col gap-1.5 pl-5">
        {QUESTIONS.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ol>
      <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-amber-950">
        먹는 약은 스스로 판단해 끊거나 바꾸지 말고, 병원이나 약을 처방한 의사에게 먼저 물어보세요.
        당뇨약과 인슐린은 금식과 겹치니 꼭 물어보세요.
      </p>
      <Link
        href={articlePath("checkup-preparation")}
        className="mt-1 inline-flex min-h-[44px] items-center font-medium text-blue-600 hover:underline"
      >
        검진 전날과 당일 준비사항 보기 →
      </Link>
      <CopyQuestionsButton questions={QUESTIONS} />

      <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">
        본 사이트는 예약을 대행하지 않으며, 실제 예약 가능 여부·검진 항목·금식 및 준비 사항은 반드시
        해당 병원에 직접 확인해 주세요.
      </p>
    </section>
  );
}
