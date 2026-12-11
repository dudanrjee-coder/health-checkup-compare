import { SENIOR_SITE_URL } from "@/lib/site";

/** 글마다 이어서 볼 만한 어르신지원금 쪽. 여기 없는 글(영유아·학생·직장인 검진 등)에는 상자가 안 나온다 */
const DENTAL = { path: "/health/denture", label: "틀니 값, 얼마만 내면 되나" };
const IMPLANT = { path: "/health/implant", label: "임플란트 건강보험" };
const CAP = { path: "/health/copay-cap", label: "병원비를 많이 냈을 때 돌려받기" };
const CATASTROPHIC = { path: "/health/catastrophic-medical", label: "큰 병원비 지원" };
const DEMENTIA = { path: "/health/dementia-test", label: "치매 검사 받기" };
const FLU = { path: "/health/flu-shot", label: "65세부터 독감 주사 무료" };
const PENSION = { path: "/money/basic-pension", label: "기초연금" };
const MEDICAL_AID = { path: "/health/medical-aid", label: "의료급여" };

const LINKS: Record<string, { path: string; label: string }[]> = {
  "national-checkup-eligibility": [FLU, PENSION],
  "general-checkup-items": [FLU, DEMENTIA],
  "missed-checkup": [FLU, PENSION],
  "finding-checkup-center": [FLU, CAP],
  "oral-checkup": [DENTAL, IMPLANT],
  "medicaid-transition-checkup": [MEDICAL_AID, PENSION],
  "bone-density-test": [DEMENTIA, FLU],
  "six-cancer-screenings": [CAP, CATASTROPHIC],
  "reading-checkup-results": [CAP, DEMENTIA],
  "senior-function-tests": [DEMENTIA, FLU],
  "checkup-cost-differences": [CAP, CATASTROPHIC],
};

const LINK_CLASS =
  "font-bold text-[#2563eb] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

/**
 * 검진 안내 글 아래의 「부모님이 받을 수 있는 다른 것」 상자. 같은 운영자의 다른 사이트로
 * 나가는 링크라 그 사실을 상자에 적는다. `SENIOR_SITE_URL`이 비어 있으면 아무것도 안 그린다.
 */
export default function SeniorSiteLinks({ slug }: { slug: string }) {
  const links = LINKS[slug];
  if (!SENIOR_SITE_URL || !links) return null;
  return (
    <div className="flex flex-col gap-2 rounded-[18px] border border-amber-200 bg-amber-50 px-5 py-4">
      <p className="m-0 font-bold text-slate-900">부모님이 65세가 넘으셨다면, 이런 것도 받으실 수 있는지 보세요</p>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {links.map((l) => (
          <li key={l.path}>
            <a href={`${SENIOR_SITE_URL}${l.path}`} className={LINK_CLASS}>
              {l.label} ›
            </a>
          </li>
        ))}
        <li>
          <a href={`${SENIOR_SITE_URL}/all`} className={LINK_CLASS}>
            태어난 해로 한 번에 찾기 ›
          </a>
        </li>
      </ul>
      <p className="m-0 text-[13px] text-slate-600">
        같은 운영자가 만든 어르신 복지 안내 사이트 「어르신지원금」으로 이동합니다.
      </p>
    </div>
  );
}
