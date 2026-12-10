"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatWon, formatWonRange } from "@/lib/formatWon";
import { tierBadgeStyle } from "@/lib/tierColors";
import { Tier, TIER_LIST } from "@/types/hospital";

/**
 * 지역 비용 페이지(/cost/[sido])의 병원 목록. **정렬·거르기만 클라이언트**이고,
 * 첫 화면(금액순·남성 기준·전체)은 서버 HTML에 전부 들어가 JS가 없어도 읽을 수 있다.
 *
 * 거르기는 항목을 지우지 않고 hidden으로 감춘다. 정렬은 순서를 바꿔 그린다.
 * 목록이 길면 JS가 켜진 뒤에 처음 15곳만 남기고 접는다. 서버 HTML에는 접힌 것이 없어
 * JS가 없거나 검색엔진이 읽을 때는 전부 보인다.
 * 모바일은 카드, md 이상은 같은 요소를 한 줄로 늘어놓는다(가로 스크롤 없음).
 */

interface Won {
  min: number;
  max: number;
}

export interface CostRow {
  id: string;
  name: string;
  href: string;
  sigungu: string;
  tier: Tier;
  phone: string;
  verifiedAt: string;
  basicName: string | null;
  male: Won | null;
  female: Won | null;
  top: { name: string | null; male: Won | null; female: Won | null } | null;
  notes: { label: string; text: string }[];
}

type SortKey = "price" | "name" | "sigungu";
type Sex = "male" | "female";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "price", label: "금액순" },
  { key: "name", label: "이름순" },
  { key: "sigungu", label: "시·군·구순" },
];

/** 중앙값을 내는 최소 병원 수(lib/checkupPrices.ts의 MIN_SAMPLE과 같다) */
const MIN_SAMPLE = 3;

/** 처음에 펼쳐 둘 병원 수. 조금 넘는 정도면 접지 않는다 */
const PAGE = 15;
const FOLD_FROM = 20;

const byName = (a: CostRow, b: CostRow) => a.name.localeCompare(b.name, "ko");

function sortRows(rows: CostRow[], key: SortKey, sex: Sex): CostRow[] {
  const price = (r: CostRow) => r[sex]?.min ?? Number.POSITIVE_INFINITY;
  return [...rows].sort((a, b) => {
    if (key === "name") return byName(a, b);
    if (key === "sigungu") return a.sigungu.localeCompare(b.sigungu, "ko") || byName(a, b);
    return price(a) - price(b) || byName(a, b);
  });
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** 남·여 금액을 한 줄로. 같으면 한 번만 적고, 금액 중간에서는 줄을 바꾸지 않는다 */
function PairAmount({ male, female }: { male: Won | null; female: Won | null }) {
  const same = male && female && male.min === female.min && male.max === female.max;
  const parts = same
    ? [formatWonRange(male)]
    : [male && `남 ${formatWonRange(male)}`, female && `여 ${formatWonRange(female)}`].filter(
        (t): t is string => Boolean(t)
      );
  return (
    <span className="tabular-nums text-slate-700">
      {parts.map((t, i) => (
        <span key={t}>
          {i > 0 && " · "}
          <span className="whitespace-nowrap">{t}</span>
        </span>
      ))}
    </span>
  );
}

/** 문장 속 금액("47만 3천원", "20만~38만원")이 줄 끝에서 갈라지지 않게 묶는다 */
function NoteText({ text }: { text: string }) {
  const parts = text.split(/(\d[\d,.]*만?(?:~\d[\d,.]*)?만?(?:[ \u00a0]?\d[\d,]*천?)?원)/);
  return (
    <>
      {parts.map((t, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {t}
          </span>
        ) : (
          t
        )
      )}
    </>
  );
}

function Amount({ label, value, on }: { label: string; value: Won | null; on: boolean }) {
  return (
    <div className={`rounded-lg px-2.5 py-1 ${on ? "bg-blue-50" : "bg-slate-50"}`}>
      <dt className="text-[12px] text-slate-500">{label}</dt>
      <dd
        className={`m-0 whitespace-nowrap text-[15px] font-bold tracking-tight tabular-nums ${
          on ? "text-blue-700" : "text-slate-800"
        }`}
      >
        {value ? formatWonRange(value) : "병원문의"}
      </dd>
    </div>
  );
}

const CHIP = "rounded-full border-[1.5px] px-3 py-1.5 text-[13px] transition-colors";
const chip = (on: boolean) =>
  `${CHIP} ${
    on
      ? "border-slate-900 bg-slate-900 text-white"
      : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
  }`;

export default function CostList({ rows }: { rows: CostRow[] }) {
  const [sort, setSort] = useState<SortKey>("price");
  const [sex, setSex] = useState<Sex>("male");
  const [sigungu, setSigungu] = useState("all");
  const [tier, setTier] = useState<Tier | "all">("all");

  const sorted = useMemo(() => sortRows(rows, sort, sex), [rows, sort, sex]);
  const districts = useMemo(
    () => [...new Set(rows.map((r) => r.sigungu))].sort((a, b) => a.localeCompare(b, "ko")),
    [rows]
  );
  const tiers = TIER_LIST.filter((t) => rows.some((r) => r.tier === t));

  const visible = (r: CostRow) =>
    (sigungu === "all" || r.sigungu === sigungu) && (tier === "all" || r.tier === tier);
  const shown = sorted.filter(visible);
  const [folded, setFolded] = useState(false);
  useEffect(() => setFolded(true), []);
  const fold = folded && shown.length >= FOLD_FROM;
  const inView = new Set((fold ? shown.slice(0, PAGE) : shown).map((r) => r.id));
  const amounts = shown.flatMap((r) => (r[sex] ? [r[sex]!.min] : []));
  const sexLabel = sex === "male" ? "남성" : "여성";

  return (
    <>
      <div className="flex flex-col gap-3 rounded-[18px] border border-slate-200 bg-white px-4 py-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="금액 기준">
            <span className="mr-0.5 text-[13px] text-slate-500">금액 기준</span>
            {(["male", "female"] as const).map((s) => (
              <button key={s} type="button" aria-pressed={sex === s} onClick={() => setSex(s)} className={chip(sex === s)}>
                {s === "male" ? "남성" : "여성"}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="정렬">
            <span className="mr-0.5 text-[13px] text-slate-500">정렬</span>
            {SORTS.map((s) => (
              <button key={s.key} type="button" aria-pressed={sort === s.key} onClick={() => setSort(s.key)} className={chip(sort === s.key)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <label className="flex items-center gap-2 text-[13px] text-slate-500">
            시·군·구
            <select
              value={sigungu}
              onChange={(e) => setSigungu(e.target.value)}
              className="min-h-[36px] rounded-lg border-[1.5px] border-slate-200 bg-white px-2.5 text-[14px] text-slate-900"
            >
              <option value="all">전체</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-[13px] text-slate-500">
            등급
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value as Tier | "all")}
              className="min-h-[36px] rounded-lg border-[1.5px] border-slate-200 bg-white px-2.5 text-[14px] text-slate-900"
            >
              <option value="all">전체</option>
              {tiers.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="m-0 text-[13px] text-slate-600" role="status">
          {shown.length === 0
            ? "조건에 맞는 병원이 없습니다."
            : `조건에 맞는 병원 ${shown.length}곳입니다.` +
              (amounts.length >= MIN_SAMPLE
                ? ` ${sexLabel} 기본 패키지 중앙값은 ${formatWon(median(amounts))}입니다(${amounts.length}곳 기준).`
                : "")}
        </p>
      </div>

      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {sorted.map((r) => (
          <li
            key={r.id}
            hidden={!inView.has(r.id)}
            className="break-keep rounded-2xl border border-slate-200 bg-white px-4 py-3"
          >
            <div className="flex flex-col gap-2 md:grid md:grid-cols-[minmax(0,1fr)_300px] md:items-start md:gap-x-5">
              <div className="min-w-0">
                <h3 className="m-0 text-base font-bold leading-snug">
                  <Link
                    href={r.href}
                    prefetch={false}
                    className="text-slate-900 underline decoration-slate-300 underline-offset-4 hover:text-blue-700 hover:decoration-blue-600"
                  >
                    {r.name}
                  </Link>
                </h3>
                <p className="m-0 mt-1 flex flex-wrap items-center gap-x-2 text-[13px] text-slate-500">
                  <span
                    className="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold"
                    style={tierBadgeStyle(r.tier)}
                  >
                    {r.tier}
                  </span>
                  <span>{r.sigungu}</span>
                  {r.phone && (
                    <a
                      href={`tel:${r.phone.replace(/[^0-9+]/g, "")}`}
                      aria-label={`${r.name} 전화 ${r.phone}`}
                      className="relative whitespace-nowrap py-1 font-medium text-blue-600 before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] hover:underline"
                    >
                      {r.phone}
                    </a>
                  )}
                  <span className="whitespace-nowrap">{`확인일 ${r.verifiedAt}`}</span>
                </p>
              </div>
              <div className="min-w-0">
                <p className="m-0 mb-1 text-[13px] font-medium text-slate-700 [overflow-wrap:anywhere]">
                  {r.basicName ?? "종합검진"}
                </p>
                <dl className="m-0 grid grid-cols-2 gap-1.5">
                  <Amount label="남성" value={r.male} on={sex === "male"} />
                  <Amount label="여성" value={r.female} on={sex === "female"} />
                </dl>
                {r.top && (
                  <p className="m-0 mt-1.5 text-[13px] leading-relaxed text-slate-500 [overflow-wrap:anywhere]">
                    {`상위 패키지${r.top.name ? ` ${r.top.name}` : ""} `}
                    <PairAmount male={r.top.male} female={r.top.female} />
                  </p>
                )}
              </div>
              {r.notes.length > 0 && (
                <ul className="m-0 flex list-none flex-col gap-0.5 border-t border-slate-100 p-0 pt-2 text-[13px] leading-relaxed text-slate-600 [overflow-wrap:anywhere] md:col-span-2">
                  {r.notes.map((n) => (
                    <li key={`${n.label}-${n.text}`}>
                      <span className="text-slate-500">{`${n.label}: `}</span>
                      <NoteText text={n.text} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ul>
      {fold && (
        <button
          type="button"
          onClick={() => setFolded(false)}
          className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-[14px] font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-50"
        >
          {`나머지 ${shown.length - PAGE}곳 더 보기`}
        </button>
      )}
    </>
  );
}
