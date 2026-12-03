"use client";

import { useMemo, useState } from "react";

import { fill, type IntlLabels } from "@/lib/intlLocales";

/**
 * 외국인용 다국어 페이지(/en, /zh …)의 병원 목록 + 지역·언어 필터.
 * 서버 페이지가 필요한 값만 추려서 넘긴다(note 같은 긴 한국어 기록은 넘기지 않는다).
 * 필터 값은 데이터의 영문 값으로 비교하고, 화면에만 각 언어 이름을 보인다.
 */
export interface IntlCard {
  id: string;
  nameEn: string;
  nameKo: string;
  /** 등급 배지: 상급종합병원 → "tertiary", 지방의료원 → "publicMedicalCenter" */
  tierBadge: "tertiary" | "publicMedicalCenter";
  sidoEn: string;
  district: string;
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

const ALL = "__all__";

export default function IntlHospitalList({ cards, t }: { cards: IntlCard[]; t: IntlLabels }) {
  const report: Record<IntlCard["englishReport"], string> = {
    yes: t.reportYes,
    no: t.reportNo,
    "not stated": t.reportNotStated,
  };
  const langName = (l: string) => t.languageNames[l] ?? l;
  const regionName = (r: string) => t.regionNames[r] ?? r;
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
    <section className="flex flex-col gap-4">
      <form
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
          {t.filterRegion}
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal text-slate-900"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === ALL ? t.all : regionName(r)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
          {t.filterLanguage}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal text-slate-900"
          >
            {languages.map((l) => (
              <option key={l} value={l}>
                {l === ALL ? t.all : langName(l)}
              </option>
            ))}
          </select>
        </label>
      </form>

      <p className="m-0 text-sm text-slate-600" aria-live="polite">
        {fill(t.countHospitals, { n: shown.length })}
      </p>

      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {shown.map((c) => (
          <li key={c.id}>
            <article className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[12.5px] font-semibold text-violet-800">
                      {t[c.tierBadge]}
                    </span>
                    {c.centerNameEn && (
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[12.5px] font-semibold text-sky-900">
                        {t.intlCenterBadge}
                      </span>
                    )}
                  </div>
                  <h3 className="m-0 text-lg font-bold leading-snug" lang="en" dir="ltr">
                    {c.nameEn}
                  </h3>
                  <p className="m-0 text-sm text-slate-600" lang="ko">
                    {c.nameKo}
                  </p>
                  <p className="m-0 mt-0.5 text-sm text-slate-600"><bdi>{c.district}</bdi>
                    {t.dir === "rtl" ? "، " : ", "}
                    {regionName(c.sidoEn)}</p>
                </div>
                {c.englishUrl && (
                  <a
                    href={c.englishUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    {t.officialButton}
                  </a>
                )}
              </div>

              <dl className="m-0 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-[12.5px] text-slate-600">{t.languagesLabel}</dt>
                  <dd className="m-0 mt-0.5 font-semibold">
                    {c.languages.length ? c.languages.map(langName).join(t.listSep) : t.notStated}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-[12.5px] text-slate-600">{t.reportLabel}</dt>
                  <dd className="m-0 mt-0.5 font-semibold">{report[c.englishReport]}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-[12.5px] text-slate-600">{t.contactLabel}</dt>
                  <dd className="m-0 mt-0.5 break-words font-semibold">
                    {c.phone ? <a dir="ltr" href={`tel:${c.phone.split("/")[0].replace(/[^+\d]/g, "")}`}>{c.phone}</a> : null}
                    {c.phone && c.email ? <br /> : null}
                    {c.email ? <a dir="ltr" href={`mailto:${c.email}`}>{c.email}</a> : null}
                    {!c.phone && !c.email ? t.seeOfficial : null}
                  </dd>
                </div>
              </dl>

              {c.centerNameEn && (
                <p className="m-0 text-sm text-slate-700" lang="en" dir="ltr">
                  {c.centerNameEn}
                </p>
              )}
              {(t.notes[c.id] ?? (t.langTag === "en" ? c.noteEn : undefined)) && (
                <p className="m-0 text-sm text-slate-700">{t.notes[c.id] ?? c.noteEn}</p>
              )}

              <p className="m-0 flex flex-wrap justify-between gap-2 text-[12.5px] text-slate-500">
                <a href={c.detailHref} className="font-semibold text-blue-700 hover:underline">
                  {t.detailLink}
                </a>
                <span>{fill(t.checkedOn, { date: c.checkedAt })}</span>
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
