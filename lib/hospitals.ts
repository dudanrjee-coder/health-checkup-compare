import "server-only";
import rawHospitals from "@/data/hospitals.json";
import { Hospital } from "@/types/hospital";

/**
 * 전체 병원 원본. **서버(빌드) 전용이다** — 조사 기록 `note`가 약 2.5MB라 클라이언트
 * 컴포넌트가 가져오면 그대로 브라우저로 내려간다(README 81번). 위의 "server-only"가
 * 그런 import를 빌드 오류로 막는다.
 *
 * 홈 화면(클라이언트)은 `lib/cardHospitals.ts`의 화면용 목록을 쓰고, 검색·필터 함수는
 * `lib/hospitalSearch.ts`에 있다.
 */
export const hospitals: Hospital[] = rawHospitals as Hospital[];
