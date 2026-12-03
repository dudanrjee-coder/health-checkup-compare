import rawInternational from "@/data/international.json";
import { hospitals } from "@/lib/hospitals";
import { SIDO_SLUG } from "@/lib/sidoSlugs";
import type { Hospital, Sido } from "@/types/hospital";
import type { InternationalInfo } from "@/types/international";

const international = rawInternational as InternationalInfo[];

/** 영어 페이지에 쓰는 시·도 영문 이름. 슬러그 표기(로마자 표기법)를 그대로 따른다 */
export const SIDO_EN: Record<Sido, string> = {
  서울특별시: "Seoul",
  부산광역시: "Busan",
  대구광역시: "Daegu",
  인천광역시: "Incheon",
  전남광주통합특별시: "Jeonnam-Gwangju",
  대전광역시: "Daejeon",
  울산광역시: "Ulsan",
  세종특별자치시: "Sejong",
  경기도: "Gyeonggi-do",
  강원특별자치도: "Gangwon",
  충청북도: "Chungbuk",
  충청남도: "Chungnam",
  전북특별자치도: "Jeonbuk",
  경상북도: "Gyeongbuk",
  경상남도: "Gyeongnam",
  제주특별자치도: "Jeju",
};

/**
 * 시·군·구 영문 표기(국어의 로마자 표기법, 행정구역 공식 영문 표기 관례).
 * 영어 페이지에 실리는 병원(상급종합병원·의료원)의 시·군·구만 둔다. 없으면 한글 그대로 보인다.
 */
const DISTRICT_EN: Record<string, string> = {
  강남구: "Gangnam-gu",
  강릉시: "Gangneung-si",
  광진구: "Gwangjin-gu",
  구로구: "Guro-gu",
  남구: "Nam-gu",
  남동구: "Namdong-gu",
  달서구: "Dalseo-gu",
  동구: "Dong-gu",
  동대문구: "Dongdaemun-gu",
  동작구: "Dongjak-gu",
  부산진구: "Busanjin-gu",
  부천시: "Bucheon-si",
  서구: "Seo-gu",
  서대문구: "Seodaemun-gu",
  서초구: "Seocho-gu",
  "성남시 분당구": "Bundang-gu, Seongnam-si",
  성동구: "Seongdong-gu",
  성북구: "Seongbuk-gu",
  송파구: "Songpa-gu",
  "수원시 영통구": "Yeongtong-gu, Suwon-si",
  "안산시 단원구": "Danwon-gu, Ansan-si",
  양천구: "Yangcheon-gu",
  원주시: "Wonju-si",
  익산시: "Iksan-si",
  "전주시 덕진구": "Deokjin-gu, Jeonju-si",
  제물포구: "Jemulpo-gu",
  종로구: "Jongno-gu",
  중구: "Jung-gu",
  진주시: "Jinju-si",
  "천안시 동남구": "Dongnam-gu, Cheonan-si",
  "청주시 서원구": "Seowon-gu, Cheongju-si",
  충주시: "Chungju-si",
  화순군: "Hwasun-gun",
};

export function districtEn(sigungu: string): string {
  return DISTRICT_EN[sigungu] ?? sigungu;
}

export interface EnHospital {
  hospital: Hospital;
  intl: InternationalInfo;
  sidoEn: string;
  sidoSlug: string;
}

const byId = new Map(hospitals.map((h) => [h.id, h]));

/**
 * 영어 페이지에 싣는 병원. international.json에 있고, 외국인 검진을 공식 안내하며,
 * hospitals.json에 같은 id가 있는 병원만. 시·도 순서(SIDO_LIST 순) → 영문명 순.
 */
export function enHospitals(): EnHospital[] {
  const order = Object.keys(SIDO_EN);
  return international
    .filter((i) => i.checkupForForeigners === "yes" && byId.has(i.id))
    .map((intl) => {
      const hospital = byId.get(intl.id)!;
      const sido = hospital.region.sido;
      return { hospital, intl, sidoEn: SIDO_EN[sido], sidoSlug: SIDO_SLUG[sido] };
    })
    .sort(
      (a, b) =>
        order.indexOf(a.hospital.region.sido) - order.indexOf(b.hospital.region.sido) ||
        a.intl.nameEn.localeCompare(b.intl.nameEn)
    );
}
