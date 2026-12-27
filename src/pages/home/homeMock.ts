// 홈 API가 나오기 전까지 쓰는 가짜 데이터. API 모양이 정해지면 맞춰서 바꾼다.

/** 이번 달 저축 목표. 금액은 원 단위이고, 계산은 모두 서버가 한다 */
export type SavingGoal = {
  month: number
  goal: number
  saved: number
  /** 목표까지 남은 금액. 다 모았으면 0 */
  remaining: number
  /** 지킴률(%). 목표를 넘으면 100보다 커진다 */
  percent: number
}

export const mockSavingGoal: SavingGoal = {
  month: 11,
  goal: 300_000,
  saved: 180_000,
  remaining: 120_000,
  percent: 60,
}

/** 도토리 개수와 지금까지 모은 경험치(하트) */
export const mockCounters = { acorns: 120, experience: 244 }
