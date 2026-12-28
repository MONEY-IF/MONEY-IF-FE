// 판정 API가 나올 때까지 쓰는 목 데이터. 문장 이해와 판정 계산은 서버가 하고, 여기서는 시안의 예시 값을 돌려준다.

/** 서버가 알려줄 오늘 날짜. 시안 기준일 */
export const TODAY = '2026-11-12'

/** 내가 한 말을 모아가 이해한 내용 */
export type Ask = {
  item: string
  /** 말에 금액이 없으면 null */
  amount: number | null
  /** YYYY-MM-DD */
  date: string
}

const UNDERSTOOD: Record<string, Ask> = {
  '오늘 30만 원짜리 헤드폰 사도 돼?': {
    item: '헤드폰',
    amount: 300_000,
    date: TODAY,
  },
  '다음 주에 운동화 12만 원': {
    item: '운동화',
    amount: 120_000,
    date: '2026-11-19',
  },
  '이번 주말 여행 20만 원': {
    item: '여행',
    amount: 200_000,
    date: '2026-11-14',
  },
}

/** 예시가 아닌 말은 이름만 알아들은 것으로 치고 금액을 되묻는다 */
export function understand(text: string): Ask {
  return UNDERSTOOD[text] ?? { item: text, amount: null, date: TODAY }
}
