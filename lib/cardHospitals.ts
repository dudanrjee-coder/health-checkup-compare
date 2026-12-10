import cards from "@/data/hospitals.json?card";
import type { CardHospital } from "@/lib/clientData";

/**
 * 홈 카드·지도·검색이 쓰는 **화면용 병원 목록**. `hospitals.json`과 병원 수·순서가 같고,
 * 조사 기록(`note`·`publicNote` 등) 없이 화면에 나가는 값만 있다.
 *
 * `?card`는 실제 파일이 아니다. `next.config.mjs`의 로더가 빌드할 때마다
 * `hospitals.json`을 읽어 `lib/clientData.ts`의 `toCardHospital`로 바꿔 준다. 따로 만들어
 * 두는 파일이 없어 어긋날 일이 없고, 손으로 돌릴 명령도 없다(README 81번).
 */
export const cardHospitals: CardHospital[] = cards;
