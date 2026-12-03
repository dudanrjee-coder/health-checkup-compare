"use client";

import { useMemo, useState } from "react";

/**
 * 영어 페이지(/en)의 병원 목록 + 지역·언어 필터.
 * 서버 페이지가 필요한 값만 추려서 넘긴다(note 같은 긴 한국어 기록은 넘기지 않는다).
 */
export interface EnCard {
  id: string;
  nameEn: string;
  nameKo: string;
  sidoEn: string;
  district: string;
  tierEn: string;
  centerNameEn?: string;
  languages: string[];
  englishReport: "yes" | "no" | "not stated";
  phone?: string;
  email?: string;
  englishUrl?: string;
  noteEn?: string;
  detailHref: string;
  checkedAt: string;
}

const ALL = "All";

const REPORT_LABEL: Record<EnCard["englishReport"], string> = {
  yes: "English report available",
  no: "Report in Korean only",
  "not stated": "Report language not stated",
};

export default function EnHospitalList({ cards }: { cards: EnCard[] }) {
  const regions = useMemo(() => [ALL, ...Array.from(new Set(cards.map((c) => c.sidoEn)))], [cards]);
  const languages = useMemo(
    () => [ALL, ...Array.from(new Set(cards.flatMap((c) => c.languages))).sort()],
    [cards]
  );
  const [region, setRegion] = useState(ALL);
  const [language, setLanguage] = useState(ALL);

  const shown = cards.filter(
    (c) => (region === ALL || c.sidoEn === region) && (language === ALL || c.languages.includes(language))
  );

  return (
    <section aria-label="Hospitals" className="flex flex-col gap-4">
      <form
        aria-label="Filter hospitals"
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
          Region
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal text-slate-900"
          >
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
          Language support
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal text-slate-900"
          >
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
      </form>

      <p className="m-0 text-sm text-slate-600" aria-live="polite">
        {`${shown.length} hospital${shown.length === 1 ? "" : "s"}`}
      </p>

      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {shown.map((c) => (
          <li key={c.id}>
            <article className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[12.5px] font-semibold text-violet-800">
                      {c.tierEn}
                    </span>
                    {c.centerNameEn && (
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[12.5px] font-semibold text-sky-900">
                        International center
                      </span>
                    )}
                  </div>
                  <h3 className="m-0 text-lg font-bold leading-snug">{c.nameEn}</h3>
                  <p className="m-0 text-sm text-slate-600" lang="ko">
                    {c.nameKo}
                  </p>
                  <p className="m-0 mt-0.5 text-sm text-slate-600">{`${c.district}, ${c.sidoEn}`}</p>
                </div>
                {c.englishUrl && (
                  <a
                    href={c.englishUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    Official international page ↗
                  </a>
                )}
              </div>

              <dl className="m-0 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-[12.5px] text-slate-600">Languages</dt>
                  <dd className="m-0 mt-0.5 font-semibold">
                    {c.languages.length ? c.languages.join(", ") : "Not stated"}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-[12.5px] text-slate-600">Checkup report</dt>
                  <dd className="m-0 mt-0.5 font-semibold">{REPORT_LABEL[c.englishReport]}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-[12.5px] text-slate-600">International contact</dt>
                  <dd className="m-0 mt-0.5 break-words font-semibold">
                    {c.phone ? <a href={`tel:${c.phone.split("/")[0].replace(/[^+\d]/g, "")}`}>{c.phone}</a> : null}
                    {c.phone && c.email ? <br /> : null}
                    {c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : null}
                    {!c.phone && !c.email ? "See official page" : null}
                  </dd>
                </div>
              </dl>

              {c.centerNameEn && <p className="m-0 text-sm text-slate-700">{c.centerNameEn}</p>}
              {c.noteEn && <p className="m-0 text-sm text-slate-700">{c.noteEn}</p>}

              <p className="m-0 flex flex-wrap justify-between gap-2 text-[12.5px] text-slate-500">
                <a href={c.detailHref} className="font-semibold text-blue-700 hover:underline">
                  Checkup prices &amp; directions (Korean page) ›
                </a>
                <span>{`Checked on ${c.checkedAt} from the hospital's official site`}</span>
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
