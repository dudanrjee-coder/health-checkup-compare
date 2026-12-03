/**
 * 외국인용(영어 페이지 /en) 정보. hospitals.json과 따로 data/international.json에 둔다.
 *
 * 왜 따로 두나: hospitals.json은 한국어 조사 기록(note 등)이 길게 쌓인 원본이고,
 * 외국인용 정보는 병원 국제진료센터·영문 사이트에서 따로 조사한 값이라 출처와
 * 확인일이 다르다. 섞으면 verifiedAt(0번 원칙 완료일)의 뜻이 흐려진다.
 *
 * 규칙(README 77번):
 * - 값은 병원 **공식** 영문 사이트·국제진료센터 페이지에서 확인한 것만 넣는다.
 * - 확인 못 한 값은 넣지 않는다(englishReport는 "not stated").
 * - 영어 페이지에는 checkupForForeigners가 "yes"인 병원만 싣는다.
 */
export type EnglishReport = "yes" | "no" | "not stated";

export interface InternationalInfo {
  /** hospitals.json의 id */
  id: string;
  /** 병원 공식 영문 사이트에 적힌 영문 병원명 */
  nameEn: string;
  /** 국제진료센터 영문 이름(공식 표기). 없으면 생략 */
  centerNameEn?: string;
  /** 공식 안내에 적힌 통역·코디네이터 언어(영문 표기) */
  languages: string[];
  /** 외국인 대상 건강검진을 공식 안내하는지. 영어 페이지에는 "yes"만 싣는다 */
  checkupForForeigners: "yes";
  /** 검진 결과지를 영어로 주는지 */
  englishReport: EnglishReport;
  /** 국제진료센터 전화(공식 표기 그대로, +82 형식) */
  phone?: string;
  /** 국제진료센터 이메일(공식 표기) */
  email?: string;
  /** 영문 국제진료/검진 안내 페이지 */
  englishUrl?: string;
  /** 외국인 전용 검진 패키지 등 짧은 영문 메모(공식 안내 근거) */
  noteEn?: string;
  /** 실제로 열어 보고 값을 확인한 공식 페이지들 */
  sourceUrls: string[];
  /** 확인한 날짜 (YYYY-MM-DD) */
  checkedAt: string;
}
