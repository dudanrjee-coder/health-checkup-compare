/**
 * 검진 안내(/checkup) 글 목록. 글을 추가할 때는 여기 한 곳만 고치면 된다.
 *
 * - slug가 있는 글: /checkup/{slug} 페이지가 있어야 한다(app/checkup/{slug}/page.tsx).
 *   목록 카드가 링크가 되고 사이트맵에도 들어간다.
 * - slug가 없는 글: "준비 중"으로 흐리게 보여 주기만 한다(페이지·링크 없음).
 */
export type Article = {
  title: string;
  summary: string;
  slug?: string;
  /** 글을 처음 올린 날 (YYYY-MM-DD) */
  publishedAt?: string;
  /** 본문을 마지막으로 고친 날. 고친 적이 없으면 publishedAt과 같다 */
  updatedAt?: string;
};

export type ArticleGroup = {
  name: string;
  articles: Article[];
};

export const ARTICLE_GROUPS: ArticleGroup[] = [
  {
    name: "국가건강검진",
    articles: [
      {
        title: "2027년 건강검진 대상과 바뀌는 점",
        summary: "홀수년생 대상, 흉부 엑스레이 50세 이상으로 변경, 2026년에 못 받은 분",
        slug: "2027-national-checkup",
        publishedAt: "2026-12-26",
        updatedAt: "2026-12-26",
      },
      {
        title: "올해 내가 국가건강검진 대상일까?",
        summary: "대상 기준, 홀짝 출생연도 규칙, 3분 만에 확인하는 방법",
        slug: "national-checkup-eligibility",
        publishedAt: "2026-10-02",
        updatedAt: "2026-12-26",
      },
      {
        title: "일반검진에서 받는 검사 항목",
        summary: "문진부터 혈액·소변 검사까지 무엇을 하는지",
        slug: "general-checkup-items",
        publishedAt: "2026-10-02",
        updatedAt: "2026-12-26",
      },
      {
        title: "검진을 미뤘다면? 추가 수검 안내",
        summary: "기한을 넘겼을 때 받을 수 있는 방법",
        slug: "missed-checkup",
        publishedAt: "2026-10-02",
        updatedAt: "2026-12-26",
      },
      // 2026-11-09 초안 3편 — 2026-11-10 공개(사실 확인 반영 후 push)
      // (사용자 사실 확인 후 push. 지금 값은 초안을 쓴 날이다).
      {
        title: "국가건강검진 받을 병원, 어떻게 찾고 고를까",
        summary: "지정 검진기관 찾기, 평가정보 보는 법, 예약 전 확인할 것",
        slug: "finding-checkup-center",
        publishedAt: "2026-11-10",
        updatedAt: "2026-11-10",
      },
      {
        title: "영유아 건강검진, 언제 무엇을 받을까",
        summary: "생후 14일~71개월, 건강검진 8번·구강검진 4번의 시기와 항목",
        slug: "infant-checkup",
        publishedAt: "2026-11-10",
        updatedAt: "2026-11-10",
      },
      // 2026-11-12 공개
      {
        title: "직장인 건강검진, 회사 검진과 국가검진은 어떻게 이어지나",
        summary: "두 제도의 관계, 사무직 2년·비사무직 1년 주기, 채용 신체검사 대체",
        slug: "workplace-checkup",
        publishedAt: "2026-11-12",
        updatedAt: "2026-12-26",
      },
      {
        title: "학생 건강검진과 학교 밖 청소년 건강검진",
        summary: "초1~고1 학년별 시기와 검사 항목, 학교 밖 청소년 신청 방법",
        slug: "student-checkup",
        publishedAt: "2026-11-12",
        updatedAt: "2026-12-26",
      },
      // 2026-11-15 공개
      {
        title: "국가건강검진의 구강검진, 무엇을 보나",
        summary: "일반검진에 들어 있는 구강검진, 40세 치면세균막검사, 구강 검진기관 찾기",
        slug: "oral-checkup",
        publishedAt: "2026-11-15",
        updatedAt: "2026-12-26", // 2027년 흉부 방사선 대상 변경 반영
      },
      {
        title: "의료급여 생애전환기검진, 누가 무엇을 받나",
        summary: "2027년부터 일반검진과 통합, 2026년까지의 대상과 검사 항목",
        slug: "medicaid-transition-checkup",
        publishedAt: "2026-11-15",
        updatedAt: "2026-12-26",
      },
      // 2026-11-18 공개
      {
        title: "일반건강검진의 정신건강검사, 우울증과 조기정신증",
        summary: "20~34세 2년마다 두 검사, 35세 이후 연령대별 1회, 질환의심 때 받는 확진검사",
        slug: "mental-health-checkup",
        publishedAt: "2026-11-18",
        updatedAt: "2026-12-26",
      },
      {
        title: "장애인 건강검진기관, 어떻게 지정되고 무엇이 다른가",
        summary: "지정 근거와 절차, 지참하는 증명서, 안전·편의관리비, 기관 목록 두 곳",
        slug: "disability-checkup",
        publishedAt: "2026-11-18",
        updatedAt: "2026-12-26",
      },
      // 2026-11-28 공개 (사용자 사실 확인 후 push)
      {
        title: "골밀도검사, 국가건강검진에서 언제 받나",
        summary: "54·60·66세 여성, 고시가 정한 검사 방법 다섯 가지, 정상A·정상B(경계)·질환의심 기준",
        slug: "bone-density-test",
        publishedAt: "2026-11-28",
        updatedAt: "2026-12-26",
      },
      // 2026-12-11 공개
      {
        title: "66세부터 받는 인지기능장애검사와 노인신체기능검사",
        summary: "66세 이상 2년마다 KDSQ-C 설문(보호자 작성), 66·70·80세 낙상검사, 점수·초 단위 판정 기준",
        slug: "senior-function-tests",
        publishedAt: "2026-12-11",
        updatedAt: "2026-12-26",
      },
    ],
  },
  {
    name: "암검진",
    articles: [
      {
        title: "6대 암검진 한눈에 보기",
        summary: "위·대장·간·유방·자궁경부·폐암, 나이와 주기",
        slug: "six-cancer-screenings",
        publishedAt: "2026-10-02",
        updatedAt: "2026-10-02",
      },
      {
        title: "위내시경과 위장조영촬영, 무엇을 고를까",
        summary: "두 검사의 차이와 선택 기준",
        slug: "endoscopy-vs-upper-gi",
        publishedAt: "2026-10-02",
        updatedAt: "2026-10-02",
      },
      // 2026-11-12 공개
      {
        title: "폐암 검진, 누가 받고 무엇을 하나",
        summary: "54~74세 고위험군 기준, 갑년 계산, 저선량 흉부 CT",
        slug: "lung-cancer-screening",
        publishedAt: "2026-11-12",
        updatedAt: "2026-12-26",
      },
      // 2026-11-15 공개
      {
        title: "간암 검진, 고위험군은 6개월마다",
        summary: "40세 이상 고위험군 두 가지 기준, 6개월 주기, 간 초음파와 혈액검사",
        slug: "liver-cancer-screening",
        publishedAt: "2026-11-15",
        updatedAt: "2026-11-18", // 질병관리청 인용 축소·재작성
      },
      // 2026-11-18 공개
      {
        title: "대장암 검진, 분변잠혈검사부터 대장내시경까지",
        summary: "50세 이상 1년마다, 유예 세 가지, 1단계 대변검사의 뜻과 2단계 대장내시경",
        slug: "colorectal-cancer-screening",
        publishedAt: "2026-11-18",
        updatedAt: "2026-11-18",
      },
    ],
  },
  {
    name: "검진 전후",
    articles: [
      {
        title: "검진 전날과 당일 준비사항",
        summary: "금식 시간, 복용 중인 약, 대장내시경 장 정리",
        slug: "checkup-preparation",
        publishedAt: "2026-10-02",
        updatedAt: "2026-10-02",
      },
      {
        title: "대장내시경 장 정결, 언제부터 무엇을 할까",
        summary: "3일 전 음식, 하루 전 식사, 장정결제 나눠 마시기, 검사 뒤 주의",
        slug: "colonoscopy-bowel-prep",
        publishedAt: "2026-11-10", // 2026-11-09 초안, 2026-11-10 공개
        updatedAt: "2026-11-18", // 질병관리청 인용 축소·재작성
      },
      {
        title: "국가검진과 종합검진은 무엇이 다를까",
        summary: "비용, 검사 범위, 함께 받는 방법",
        slug: "national-vs-comprehensive",
        publishedAt: "2026-10-02",
        updatedAt: "2026-12-26",
      },
      {
        title: "검진 결과 읽는 법과 재검 안내",
        summary: "결과 받는 시기, 판정 구분, 확진검사 안내",
        slug: "reading-checkup-results",
        publishedAt: "2026-10-02",
        updatedAt: "2026-11-18", // 404 근거 링크 교체 + 판정 구분 뜻 보강
      },
      // 2026-12-11 공개
      {
        title: "건강검진 비용은 왜 병원마다 다를까",
        summary: "국가검진은 고시가 정해 어디서나 같고, 공단이 내지 않는 비용은 병원이 정한다. 견줄 때 확인할 여섯 가지",
        slug: "checkup-cost-differences",
        publishedAt: "2026-12-11",
        updatedAt: "2026-12-11",
      },
      {
        title: "검진 결과지의 혈압·혈당·콜레스테롤, 판정 기준은?",
        summary: "보건복지부 고시 판정표로 보는 정상A·정상B(경계)·질환의심 숫자, 측정 방법과 HDL만 방향이 반대인 점",
        slug: "checkup-result-numbers",
        publishedAt: "2026-12-11",
        updatedAt: "2026-12-11",
      },
    ],
  },
];

/** 검진 안내 글 경로 */
export function articlePath(slug: string): string {
  return `/checkup/${slug}`;
}

/** 발행된 글 전체(그룹을 펼친 순서 그대로) */
export function publishedArticles(): Article[] {
  return ARTICLE_GROUPS.flatMap((g) => g.articles).filter((a) => a.slug);
}

/**
 * 최근에 고친 글부터. 날짜가 같으면 목록 순서를 지킨다(정렬이 흔들리지 않게).
 * 홈 카드가 이 순서를 쓴다.
 */
export function articlesByRecency(): Article[] {
  const list = publishedArticles();
  return list
    .map((a, i) => ({ a, i }))
    .sort((x, y) => {
      const d = (v: Article) => v.updatedAt ?? v.publishedAt ?? "";
      const c = d(y.a).localeCompare(d(x.a));
      return c !== 0 ? c : x.i - y.i;
    })
    .map(({ a }) => a);
}

/** "2026-10-02" → "2026년 10월 2일" */
export function formatArticleDate(iso?: string): string | undefined {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일` : undefined;
}

/** slug로 글 하나를 찾는다. 없으면 undefined. */
export function articleBySlug(slug: string): Article | undefined {
  return publishedArticles().find((a) => a.slug === slug);
}

/**
 * 어느 병원 페이지에서나 도움이 되는 기본 글 3편. 시·도 목록 페이지가 쓴다.
 * 지역마다 다른 글을 고를 근거(지역별 데이터)가 없어 세 편을 고정으로 둔다.
 */
export const BASIC_ARTICLE_SLUGS = [
  "national-checkup-eligibility",
  "six-cancer-screenings",
  "checkup-preparation",
] as const;

export function basicArticles(): Article[] {
  return BASIC_ARTICLE_SLUGS.map(articleBySlug).filter(
    (a): a is Article => Boolean(a)
  );
}

/**
 * 병원 상세에 붙일 관련 글 2편을 **병원 데이터로** 고른다. 추측이 들어가지
 * 않도록 가진 필드만 본다.
 *
 * - 국가검진 지정기관이면 "내가 대상인지"부터가 궁금하다.
 * - 미지정·미확인이면 국가검진과 종합검진의 차이를 먼저 보는 게 맞다.
 * - 종합검진 가격이 올라와 있는 병원이면 국가검진과의 차이가 바로 이어진다.
 */
export function relatedArticles(hospital: {
  nationalScreeningDesignated?: boolean;
  priceRange?: string;
}): Article[] {
  const designated = hospital.nationalScreeningDesignated === true;
  const first = designated
    ? "national-checkup-eligibility"
    : "national-vs-comprehensive";
  const second =
    designated && hospital.priceRange
      ? "national-vs-comprehensive"
      : "checkup-preparation";
  return [first, second]
    .map(articleBySlug)
    .filter((a): a is Article => Boolean(a));
}

/** 페이지가 있는(발행된) 글의 slug 목록 — 사이트맵이 쓴다 */
export function publishedArticleSlugs(): string[] {
  return ARTICLE_GROUPS.flatMap((g) => g.articles)
    .map((a) => a.slug)
    .filter((s): s is string => Boolean(s));
}
