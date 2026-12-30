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

/** 계산에 쓰는 일정. 들어오는 돈은 +, 나가는 돈은 - */
export type Plan = {
  kind: 'income' | 'saving' | 'trip' | 'living'
  name: string
  when: string
  amount: number
}

export const FUNDS = {
  balance: 900_000,
  /** 마지노선. 통장에 꼭 남길 돈 */
  keep: 100_000,
  plans: [
    { kind: 'income', name: '알바비', when: '매달 10일', amount: 700_000 },
    {
      kind: 'saving',
      name: '노트북 모으기',
      when: '15일 · 이번 달은 12만',
      amount: -300_000,
    },
    { kind: 'trip', name: '여행', when: '12/20', amount: -300_000 },
    { kind: 'living', name: '생활비', when: '매일', amount: -10_000 },
  ] satisfies Plan[] as Plan[],
}

/** 예정지출(날짜가 정해진 지출) 중 금액이 같은 것. 무엇을 같은 소비로 볼지는 서버가 정한다 */
export function findSamePlan(ask: Ask): Plan | undefined {
  return FUNDS.plans.find((p) => p.kind === 'trip' && p.amount === -ask.amount!)
}

/** 판정 4단계: 안전, 저축 침범, 마지노선 침범, 잔고 부족 */
export type VerdictLevel = 'safe' | 'savings' | 'line' | 'short'

export type Verdict = {
  level: VerdictLevel
  /** 판정서 번호와 날짜 */
  no: string
  date: string
  item: string
  amount: number
  /** 저축 지키며 쓸 수 있는 돈 */
  available: number
  /** 이대로 사면 바뀌는 것 */
  effects: { label: string; value: string }[]
}

const EFFECTS: Record<VerdictLevel, Verdict['effects']> = {
  safe: [
    { label: '11월 저축', value: '30만 그대로' },
    { label: '노트북 목표', value: '12/15 그대로' },
    { label: '다음 달 모아', value: '건강하게 그대로' },
  ],
  savings: [
    { label: '11월 저축', value: '30만에서 20만으로' },
    { label: '노트북 목표', value: '12/15에서 1/15로' },
    { label: '다음 달 모아', value: '지금 그대로' },
  ],
  line: [
    { label: '저축', value: '11월, 12월 모두 멈춤' },
    { label: '저축을 멈춰도 남는 돈', value: '12/9에 3만 원' },
    { label: '다음 달 모아', value: '지금 그대로' },
  ],
  short: [
    { label: '저축', value: '11월, 12월 모두 멈춤' },
    { label: '저축을 멈춰도 모자란 돈', value: '12/9에 17만 원' },
    { label: '다음 달 모아', value: '지금 그대로' },
  ],
}

/** 금액으로 네 가지 예시 중 하나를 고른다. '이대로 사면' 값은 시안 그대로라 금액과 맞지 않을 수 있다 */
export async function judge(ask: Ask): Promise<Verdict> {
  await new Promise((resolve) => setTimeout(resolve, 1500))
  const amount = ask.amount ?? 0
  let level: VerdictLevel = 'short'
  if (amount <= 600_000) level = 'line'
  if (amount <= 300_000) level = 'savings'
  if (amount <= 200_000) level = 'safe'

  return {
    level,
    no: '0007',
    date: TODAY,
    item: ask.item,
    amount,
    available: 200_000,
    effects: EFFECTS[level],
  }
}
