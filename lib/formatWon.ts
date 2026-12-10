/**
 * 원 단위 금액을 "47만 3천원" 꼴로 적는다. 서버·클라이언트가 같이 쓰므로
 * 데이터 파일을 끌고 오지 않도록 따로 둔다.
 */
export function formatWon(won: number): string {
  const man = Math.floor(won / 10000);
  const rest = Math.round(won % 10000);
  const head = man > 0 ? `${man.toLocaleString("ko-KR")}만` : "";
  if (rest === 0) return `${head}원`;
  const tail = rest % 1000 === 0 ? `${rest / 1000}천원` : `${rest.toLocaleString("ko-KR")}원`;
  return head ? `${head} ${tail}` : tail;
}

/** 범위면 "74만~87만원", 하나면 "45만원" */
export function formatWonRange(range: { min: number; max: number }): string {
  if (range.min === range.max) return formatWon(range.min);
  return `${formatWon(range.min).replace(/원$/, "")}~${formatWon(range.max)}`;
}
