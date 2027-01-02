// 판정 API가 나올 때까지 쓰는 목 데이터. 문장 이해와 판정 계산은 서버가 하고, 여기서는 시안의 예시 값을 돌려준다.

import type { PlanIcon } from './plan/planIcons'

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
  '오늘 12만 원짜리 운동화 사도 돼?': {
    item: '운동화',
    amount: 120_000,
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
  /** trip은 날짜가 정해졌거나 매달 나가는 돈 */
  kind: 'income' | 'saving' | 'trip' | 'living'
  /** 수입·지출 추가에서 고른 아이콘. 없으면 kind에 맞는 것을 쓴다 */
  icon?: PlanIcon
  name: string
  when: string
  amount: number
  /** 한 번만 들어오거나 나가는 돈만. YYYY-MM-DD */
  date?: string
  /** 매달 들어오거나 나가는 돈만. 며칠인지 */
  day?: number
  /** 저축만. 이번 달에 모을 돈 */
  thisMonth?: number
}

export const FUNDS = {
  /** 첫 판정 전이라 아직 안 적었으면 null */
  balance: 900_000 as number | null,
  /** 마지노선. 통장에 꼭 남길 돈 */
  keep: 100_000,
  plans: [
    {
      kind: 'income',
      name: '알바비',
      when: '매달 10일',
      amount: 700_000,
      day: 10,
    },
    {
      kind: 'saving',
      name: '노트북 모으기',
      when: '15일 · 이번 달은 12만',
      amount: -300_000,
      thisMonth: 120_000,
    },
    {
      kind: 'trip',
      name: '여행',
      when: '12/20',
      amount: -300_000,
      date: '2026-12-20',
    },
    { kind: 'living', name: '생활비', when: '매일', amount: -10_000 },
  ] satisfies Plan[] as Plan[],
}

/** 처음 값. 이전 대화 예시를 계산할 때 쓴다 */
export const START_FUNDS = { ...FUNDS }

/** 다시 물어볼 날이 된 미룬 고민. 언제 묻는지 정해지면 서버가 알려준다 */
export const LATER = {
  question: '오늘 30만 원짜리 헤드폰 사도 돼?',
  /** 미룬 날 */
  since: '2026-11-05',
}

/** 구매 예정일이 된 예정지출. 언제 묻는지 정해지면 서버가 알려준다 */
export const DUE_PLAN = {
  kind: 'trip',
  name: '헤드폰',
  when: '12/12',
  amount: -300_000,
  date: '2026-12-12',
} satisfies Plan

/** 첫 판정 전에 정해져 있는 것. 저축 목표는 가입할 때 정한다 */
export const FIRST_PLANS: Plan[] = [
  {
    kind: 'saving',
    name: '저축 목표',
    when: '매달 15일',
    amount: -300_000,
    thisMonth: 300_000,
  },
]

const ORDER = ['income', 'saving', 'trip', 'living']

/** 일정을 시안 순서에 맞게 넣는다. at이 있으면 그 자리의 일정을 바꾼다 */
export function withPlan(plans: Plan[], plan: Plan, at?: number): Plan[] {
  if (at !== undefined) return plans.with(at, plan)
  return [...plans, plan].sort(
    (a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind),
  )
}

/** 적어 둔 일정 중 plan과 같은 것의 자리. 이름과 날짜가 같아도 금액이 다르면 다른 일정이다 */
export const indexOfPlan = (plan: Plan | null) =>
  FUNDS.plans.findIndex(
    (p) =>
      p.name === plan?.name && p.date === plan.date && p.amount === plan.amount,
  )

/** 예정지출(날짜가 정해진 지출) 중 금액이 같은 것. 무엇을 같은 소비로 볼지는 서버가 정한다 */
export function findSamePlan(ask: Ask): Plan | undefined {
  return FUNDS.plans.find((p) => p.date && p.amount === -ask.amount!)
}
