import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HomeBreadcrumb from "@/components/HomeBreadcrumb";
import HospitalDetailMap from "@/components/HospitalDetailMap";
import JsonLd from "@/components/JsonLd";
import { hospitalSummary } from "@/lib/hospitalSummary";
import { hospitalLd } from "@/lib/structuredData";
import SiteNav from "@/components/SiteNav";
import { hospitals } from "@/lib/hospitals";
import {
  DETAIL_PAGE_IDS,
  detailPath,
  detailTitle,
  isIndexable,
  sidoShort,
} from "@/lib/detailPages";
import { costPath, isOnCostPage } from "@/lib/checkupPrices";
import { INFO_ICONS } from "@/lib/infoIcons";
import { sidoPath } from "@/lib/sidoSlugs";
import { splitAccessInfo } from "@/lib/noteChips";
import { nationalExtras, nationalStatement } from "@/lib/nationalStatement";
import { articlePath, relatedArticles } from "@/lib/articles";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";
import { tierBadgeStyle } from "@/lib/tierColors";
import BoldText from "@/components/BoldText";
import BookingChecklist from "@/components/BookingChecklist";
import { displayAddress } from "@/lib/displayAddress";
import {
  publicCell,
  publicNoteParagraphs,
  publicReservationText,
} from "@/lib/displayMemo";
import { hospitalSiteUrl, sourceLabel } from "@/lib/hospitalLink";
import { Hospital, hasCoords, toMapHospital } from "@/types/hospital";

/**
 * 병원 상세 페이지. **서버 컴포넌트다** — 병원명·주소·검진 정보가 HTML에 그대로
 * 들어가야 검색엔진과 애드센스가 읽을 수 있다. 클라이언트로 내려가는 것은 지도뿐이다
 * (`HospitalDetailMap`).
 *
 * hospitals.json의 전체 병원(`DETAIL_PAGE_IDS`)을 빌드 때 정적으로 만들고,
 * `dynamicParams = false`로 목록에 없는 id는 404가 나게 한다.
 *
 * 데이터가 고르지 않은 병원도 같은 페이지로 그린다 — 좌표가 없으면 지도 대신
 * 주소만, 시군구가 없으면 위치 표시에서 그 단계만, 같은 시군구 병원이 없으면
 * 그 섹션을 숨긴다. 검진 정보 표는 값이 있는 칸만 그리고,
 * 확인 못 한 항목은 표 아래 한 줄에 이름을 모아 알린다(2026-12-20 사장님 결정).
 */

/** 실제로 적힌 값만 돌려준다. 데이터에 "병원문의"라고 글자로 적힌 칸(3곳)도 빈 칸으로 본다. */
function filledValue(value?: string): string | undefined {
  const v = value?.trim();
  return v && v !== "병원문의" ? v : undefined;
}

/** 마지막 글자 받침에 맞춘 보조사(은/는). 한글이 아니면 "은(는)". */
function topicJosa(word: string): string {
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return "은(는)";
  return (c - 0xac00) % 28 === 0 ? "는" : "은";
}

/** 목록 아래 "다른 검진병원"에 최대 몇 곳까지 보여줄지 */
const NEARBY_LIMIT = 5;

export const dynamicParams = false;

export function generateStaticParams() {
  return DETAIL_PAGE_IDS.map((id) => ({ id }));
}

function findHospital(id: string): Hospital | undefined {
  return hospitals.find((h) => h.id === id);
}

/**
 * 검진 정보 표에 실제로 나가는 값. **표와 메타 설명이 같은 값을 본다** — 따로 계산하면
 * 표에 없는 항목을 메타 설명이 있다고 말하게 된다(README 81번).
 */
function displayFields(hospital: Hospital) {
  // 주차·교통은 accessInfo 한 필드에 합쳐져 있다. 카드와 같은 함수로 나눠야
  // 두 화면이 같은 문장을 같은 칸에 넣는다.
  const { parking, transit } = splitAccessInfo(
    publicCell(hospital, "accessInfo")
  );
  return {
    reservation: publicReservationText(hospital),
    price: publicCell(hospital, "priceRange"),
    result: publicCell(hospital, "resultNotice"),
    duration: publicCell(hospital, "examDuration"),
    meal: publicCell(hospital, "mealProvided"),
    parking,
    transit,
  };
}

/** 메타 설명의 마지막 문장. 표에 값이 있는 항목만 말한다. 목적격 조사는 마지막 낱말에 맞춘다. */
function descriptionItems(hospital: Hospital): string {
  const f = displayFields(hospital);
  const items: [string, string | undefined, "을" | "를"][] = [
    ["검진비용", f.price, "을"],
    ["결과통보", f.result, "를"],
    ["주차", f.parking, "를"],
    ["교통", f.transit, "을"],
    ["예약 방법", f.reservation, "을"],
  ];
  const filled = items.filter(([, value]) => value && value.trim());
  if (filled.length === 0) return "주소와 전화번호를";
  return filled.map(([label]) => label).join("·") + filled[filled.length - 1][2];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const hospital = findHospital(id);
  if (!hospital) return {};

  const { sido, sigungu } = hospital.region;
  const designation =
    hospital.nationalScreeningDesignated === true
      ? "국가건강검진 지정기관"
      : hospital.nationalScreeningDesignated === false
        ? "국가건강검진 미지정"
        : "국가건강검진 지정 여부 미확인";

  const title = detailTitle(hospital);
  const description = `${sido} ${sigungu} ${hospital.tier}, ${designation}. ${hospital.name}의 ${descriptionItems(hospital)} 한눈에 확인하세요.`;
  const canonical = detailPath(hospital.id);

  return {
    // 레이아웃의 title.template(`%s | 전국 건강검진 예약 비교`)을 타지 않도록
    // absolute로 지정한다. 상세 페이지는 접미사가 다르다.
    title: { absolute: title },
    description,
    alternates: { canonical },
    // 검진 정보가 전부 비어 있는 페이지는 색인하지 않는다(링크는 따라가도 됨).
    // 기준은 sitemap과 같은 isIndexable 하나다. 색인 대상이면 레이아웃 기본값을 따른다.
    ...(isIndexable(hospital) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "article",
      locale: "ko_KR",
      url: `${SITE_URL}${canonical}`,
      title,
      description,
    },
    twitter: { card: "summary", title, description },
  };
}

/** 검진 정보 표의 한 줄. 값이 있는 항목에만 쓴다. */
function InfoRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3 px-4 py-3">
      {/* 아이콘 배치는 카드 표와 같은 방식(flex + gap-1 + whitespace-nowrap).
          글자가 카드보다 커서(14px) 칸을 w-24로 넓혀 390px에서도 한 줄을 지킨다. */}
      <dt className="flex w-24 shrink-0 items-start gap-1 whitespace-nowrap text-sm font-medium text-slate-500">
        <span aria-hidden>{icon}</span>
        {label}
      </dt>
      {/* min-w-0 + overflow-wrap:anywhere: "340·350·3314·…"처럼 띄어쓰기 없이 이어진
          버스 번호가 한 덩어리로 남아 375px에서 가로 스크롤을 만들었다(59곳, 2026-11-21 점검).
          줄을 넘칠 때만 끊으므로 보통 문장의 줄바꿈은 그대로다. */}
      <dd className="min-w-0 text-sm leading-relaxed text-slate-800 [overflow-wrap:anywhere]">
        <BoldText text={value} />
      </dd>
    </div>
  );
}

export default async function HospitalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const hospital = findHospital(id);
  if (!hospital) notFound();

  const { sido, sigungu } = hospital.region;
  const fields = displayFields(hospital);
  // 순서: 예약 방법이 먼저다 — 방문자가 가장 먼저 해야 할 일이다(README 81번).
  // 소요시간은 examDuration 필드다. waitingPeriod("예약 대기 기간")와 섞어 쓰지 않는다.
  const infoRows = [
    { icon: INFO_ICONS.reservation, label: "예약 방법", value: filledValue(fields.reservation) },
    { icon: INFO_ICONS.price, label: "검진비용", value: filledValue(fields.price) },
    { icon: INFO_ICONS.result, label: "결과통보", value: filledValue(fields.result) },
    { icon: INFO_ICONS.duration, label: "소요시간", value: filledValue(fields.duration) },
    { icon: INFO_ICONS.meal, label: "식사제공", value: filledValue(fields.meal) },
    { icon: INFO_ICONS.parking, label: "주차", value: filledValue(fields.parking) },
    { icon: INFO_ICONS.transit, label: "교통", value: filledValue(fields.transit) },
  ];
  const emptyLabels = infoRows.filter((r) => !r.value).map((r) => r.label);
  const siteUrl = hospitalSiteUrl(hospital);

  // 화면용 문장(publicNote)은 note에서 방문자용 문장만 그대로 옮겨 둔 필드다.
  // 아직 만들지 않은 병원은 값이 없고, 그러면 아래 섹션이 그려지지 않는다.
  // 조사 메모로 읽히는 문장은 여기서만 뺀다(lib/displayMemo.ts, README 81번).
  const publicParagraphs = publicNoteParagraphs(hospital);
  // 국가검진 상자는 note 원문이 아니라 정해진 문장으로 쓴다(조사 과정 비노출).
  const national = nationalStatement(hospital);
  const extras = nationalExtras(hospital);

  // 이 병원과 이어지는 검진 안내 글 2편
  const related = relatedArticles(hospital);

  // 시군구가 비어 있으면 "같은 시군구"를 정할 수 없으므로 목록을 만들지 않는다.
  const nearby = sigungu
    ? hospitals
        .filter(
          (h) =>
            h.id !== hospital.id &&
            h.region.sido === sido &&
            h.region.sigungu === sigungu
        )
        .slice(0, NEARBY_LIMIT)
    : [];

  return (
    <main className="min-h-screen bg-slate-50 pb-12">
      {/* 구조화 데이터 — 색인 대상 쪽에만, 화면과 같은 값으로(lib/structuredData.ts) */}
      {isIndexable(hospital) && (
        <JsonLd data={hospitalLd(hospital, { siteUrl, national: national || undefined })} />
      )}
      {/* 1) 상단 메뉴 — 다른 하위 페이지와 같은 위치(pt-5)·간격(아래 20px) */}
      <div className="mx-auto max-w-[1120px] px-4 pt-5">
        <SiteNav />
      </div>

      <div className="mx-auto max-w-[1120px] px-4 pt-5 md:grid md:grid-cols-[minmax(0,1fr)_360px] md:items-start md:gap-6">
        {/* ── 왼쪽 단(모바일에서는 위쪽): 2~6 ── */}
        <div className="flex flex-col gap-5">
          {/* 2) 위치 표시 */}
          {/* 시·도는 병원 찾기의 시·도 목록 페이지로 연결하고, 시군구가 비어 있으면 그 단계만 생략한다 */}
          <HomeBreadcrumb
            trail={[
              { label: sido, href: sidoPath(sido) },
              ...(sigungu ? [{ label: sigungu }] : []),
              { label: hospital.name },
            ]}
          />

          {/* 3) 병원명 + 배지 + 주소 */}
          <section className="flex flex-col gap-3">
            <h1 className="text-[26px] font-bold leading-tight text-slate-900">
              {hospital.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-1 text-xs font-medium"
                style={tierBadgeStyle(hospital.tier)}
              >
                {hospital.tier}
              </span>
              {/* 지정일 때만 배지를 단다(미지정·미확인은 배지 없음) */}
              {hospital.nationalScreeningDesignated === true && (
                <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
                  국가검진 지정기관
                </span>
              )}
              {hospital.affiliation && (
                <span className="text-xs text-slate-500">
                  {hospital.affiliation}
                </span>
              )}
            </div>
            {hospital.address && (
              <p className="text-sm leading-relaxed text-slate-600">
                📍 {displayAddress(hospital.address)}
              </p>
            )}
            {/* 한눈에 보기 — 이 쪽에 있는 값만 문장으로 이은 요약(lib/hospitalSummary.ts) */}
            <p className="text-sm leading-relaxed text-slate-500">{hospitalSummary(hospital)}</p>
          </section>

          {/* 4) 버튼 — 모두 높이 44px 이상 */}
          <section className="flex flex-col gap-2">
            {hospital.bookingUrl && (
              <a
                href={hospital.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                온라인 검진 예약
                {hospital.bookingType === "예약신청" && (
                  <span className="ml-1.5 text-xs font-normal text-blue-100">
                    (상담원 콜백)
                  </span>
                )}
              </a>
            )}
            <div className="flex gap-2">
              {hospital.phone && (
                <a
                  href={`tel:${hospital.phone.replace(/[^0-9+]/g, "")}`}
                  className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                >
                  📞 {hospital.phone}
                </a>
              )}
              {siteUrl && (
                <a
                  href={siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                >
                  검진센터 홈페이지 ↗
                </a>
              )}
            </div>
          </section>

          {/* 4-2) 예약 전 체크리스트 — 안내만, 입력 칸·저장·전송 없음 */}
          <BookingChecklist hospital={hospital} />

          {/* 5) 검진 정보 표 */}
          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">
              검진 정보
            </h2>
            {/* 빈 칸을 줄줄이 "병원문의"로 채우지 않는다. 대신 확인 못 한 항목은
                아래 한 줄로 반드시 알린다 — 없는 정보를 숨기지 않는다. */}
            {emptyLabels.length < infoRows.length && (
              <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                {infoRows.map((r) =>
                  r.value ? (
                    <InfoRow key={r.label} icon={r.icon} label={r.label} value={r.value} />
                  ) : null
                )}
              </dl>
            )}
            {emptyLabels.length > 0 &&
              (emptyLabels.length < infoRows.length ? (
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {`${emptyLabels.join("·")}${topicJosa(emptyLabels[emptyLabels.length - 1])} 확인하지 못했거나 아직 정리하지 못했어요. 병원에 문의해 주세요.`}
                </p>
              ) : (
                <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-500">
                  검진 정보(예약 방법·비용·결과통보 등)는 아직 확인하지 못했어요.
                  병원에 전화로 문의해 주세요.
                </p>
              ))}
            {/* 금액이 있는 병원이면 같은 시·도의 비용 비교로(README 80번) */}
            {isOnCostPage(hospital) && (
              <Link
                href={costPath(sido)}
                className="mt-2 inline-block text-sm font-medium text-blue-600 hover:underline"
              >
                {`${sidoShort(sido)} 지역 검진 비용 비교 보기 →`}
              </Link>
            )}
          </section>

          {/*
            5-2) 조사 때 확인한 내용 본문 — **note 본문화 시범 적용 10곳만**
            (`lib/noteBody.ts`의 NOTE_BODY_PILOT_IDS). 표시 규칙이 고른 문단을
            **원문 그대로** 내보낸다(요약·재작성 없음). 문단이 하나도 통과하지
            않으면 섹션을 만들지 않는다.
          */}
          {publicParagraphs.length > 0 && (
            <section>
              <h2 className="mb-2 text-base font-semibold text-slate-900">
                {`${hospital.name} 검진 안내`}
              </h2>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4">
                {publicParagraphs.map((text, i) => (
                  <p key={i} className="text-sm leading-relaxed text-slate-700">
                    <BoldText text={text} />
                  </p>
                ))}
              </div>
            </section>
          )}

          {/* 5-3) 국가건강검진 — 지정 여부·범위·기준일만 정해진 문장으로 */}
          {national && (
            <section>
              <h2 className="mb-2 text-base font-semibold text-slate-900">
                국가건강검진
              </h2>
              <p
                className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${
                  hospital.nationalScreeningDesignated === true
                    ? "border-emerald-200 bg-emerald-50/60 text-emerald-900"
                    : "border-amber-200 bg-amber-50/60 text-amber-900"
                }`}
              >
                {national}
              </p>
              {/* 범위에 들어가지 않는 다른 지정(공휴일·학교 밖 청소년)은
                  버리지 않고 상자 아래 한 줄로 둔다(2026-11-12, 독립 점검 ③). */}
              {extras && (
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {extras}
                </p>
              )}
            </section>
          )}

          {/*
            6) 공단 지정 검진 종류 칩 — 만들지 않았다.
            hospitals.json에는 nationalScreeningDesignated(boolean) 하나뿐이고
            검진 종류(일반·위암·대장암…)를 담는 구조화된 필드가 없다. note 산문을
            파싱해서 만들지 말라는 지시에 따라 섹션 자체를 생략한다.
            종류 필드가 스키마에 추가되면 여기에 칩을 넣으면 된다.
          */}
        </div>

        {/* ── 오른쪽 단(모바일에서는 아래쪽): 7~10 ── */}
        <div className="mt-5 flex flex-col gap-5 md:mt-0">
          {/* 7) 지도. 좌표가 없는 병원은 빈 지도를 띄우지 않고 주소만 보여 준다. */}
          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">
              위치
            </h2>
            {hasCoords(hospital) ? (
              <div className="h-[200px] w-full md:h-[300px]">
                {/* 지도가 쓰는 값만 넘긴다 — 병원 객체를 통째로 넘기면 note까지
                    브라우저로 따라 내려간다(화면에는 쓰이지 않는다) */}
                <HospitalDetailMap hospital={toMapHospital(hospital)} />
              </div>
            ) : (
              <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-600">
                📍 {displayAddress(hospital.address) || `${sido} ${sigungu}`.trim()}
              </p>
            )}
          </section>

          {/* 8) 같은 시군구의 다른 검진병원 — 각 병원 상세 페이지로 연결 */}
          {nearby.length > 0 && (
            <section>
              {/* 텍스트 노드를 쪼개면 SSR HTML에 `<!-- -->` 구분자가 끼므로
                  한 문자열로 만들어 둔다. */}
              <h2 className="mb-2 text-base font-semibold text-slate-900">
                {`${sigungu} 다른 검진병원`}
              </h2>
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                {nearby.map((h) => (
                  <li key={h.id}>
                    <Link
                      href={detailPath(h.id)}
                      prefetch={false}
                      className="flex min-h-[44px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
                    >
                      <span className="min-w-0 truncate text-sm text-slate-700">
                        {h.name}
                      </span>
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium"
                        style={tierBadgeStyle(h.tier)}
                      >
                        {h.tier}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 8-2) 관련 검진 안내 글 — 병원 데이터로 고른 2편(lib/articles.ts) */}
          {related.length > 0 && (
            <section>
              <h2 className="mb-2 text-base font-semibold text-slate-900">
                검진 전에 읽어 두면 좋은 글
              </h2>
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                {related.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={articlePath(a.slug!)}
                      className="flex min-h-[44px] flex-col justify-center gap-0.5 px-4 py-3 transition-colors hover:bg-slate-50"
                    >
                      <span className="text-sm font-medium text-slate-800">
                        {a.title}
                      </span>
                      <span className="text-xs text-slate-500">{a.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/checkup"
                className="mt-2 inline-block text-xs text-blue-600 hover:underline"
              >
                검진 안내 전체 보기 →
              </Link>
            </section>
          )}

          {/* 9) 확인일 · 출처 · 제보 */}
          <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-500">
            <p>
              정보 확인일{" "}
              <time dateTime={hospital.verifiedAt} className="text-slate-700">
                {hospital.verifiedAt}
              </time>
            </p>
            <p className="mt-1.5">
              {`출처: ${sourceLabel(hospital)}`}
            </p>
            <p className="mt-1.5">
              정보가 다르면 알려주세요 —{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                  `[정보 정정] ${hospital.name}`
                )}`}
                className="text-blue-600 hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </section>

          {/* 10) 이 병원이 속한 시·도의 병원 목록으로 */}
          <Link
            href={sidoPath(sido)}
            className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            {`‹ ${sido} 병원 목록`}
          </Link>
        </div>
      </div>
    </main>
  );
}
