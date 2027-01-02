// 재정 정보 API에 연결하기 전까지 쓰는 가짜 데이터. 값은 시안의 예시다.
import type { PlanEntry } from '../consult/plan/planDraft'

/** 수입이나 지출 하나. 매달 반복되면 day, 한 번뿐이면 date가 있다 */
export type FinanceItem = PlanEntry & { id: number }

export type Finance = {
  items: FinanceItem[]
  dailyLivingCost: number
  /** 마지노선. 통장에 꼭 남길 돈 */
  floorAmount: number
  saving: { amount: number; day: number }
}

export const FINANCE: Finance = {
  items: [
    {
      id: 1,
      direction: 'in',
      icon: 'income',
      name: '알바비',
      amount: 700_000,
      day: 10,
    },
    {
      id: 2,
      direction: 'out',
      icon: 'trip',
      name: '여행',
      amount: 300_000,
      date: '2026-12-20',
    },
  ],
  dailyLivingCost: 10_000,
  floorAmount: 100_000,
  saving: { amount: 300_000, day: 15 },
}
