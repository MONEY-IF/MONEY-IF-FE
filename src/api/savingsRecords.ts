import { api } from './client.ts'

/** 저축 기록 API. 인증과 재발급은 공통 클라이언트가 담당한다. */
export type RecordInput = { amount: string; date: string }

export type RecordPreview = {
  periodId: number
  periodStartDate: string
  periodEndDate: string
  targetAmount: number
  savedAmountBefore: number
  savedAmountAfter: number
  achievementRateAfter: number
  expectedRewardAcorn: number
  amountToNextReward: number | null
}

export type CreatedRecord = {
  recordId: number
  periodId: number
  savedAmount: number
  milestoneRewardAcorn: number
  guideRewardAcorn: number
  acornBalance: number
}

export type CancelledRecord = {
  recordId: number
  periodId: number
  savedAmount: number
  achievementRate: number
  acornBalance: number
}

export function createSavingsRecordsApi() {
  function payload(input: RecordInput) {
    const amount = Number(input.amount)
    if (!Number.isSafeInteger(amount) || amount <= 0 || !input.date)
      throw new Error('저축 금액과 날짜를 확인해 주세요.')
    return { amount, savedOn: input.date }
  }

  return {
    preview: (input: RecordInput) =>
      api<RecordPreview>('/api/savings/records/preview', {
        method: 'POST',
        body: payload(input),
      }),
    create: (input: RecordInput) =>
      api<CreatedRecord>('/api/savings/records', {
        method: 'POST',
        body: payload(input),
      }),
    cancel: (id: number) => {
      if (!Number.isSafeInteger(id) || id <= 0)
        throw new Error('저축 기록을 확인할 수 없습니다.')
      return api<CancelledRecord>(`/api/savings/records/${id}`, {
        method: 'DELETE',
      })
    },
  }
}
