/** 저축 기록 API. 인증 토큰의 수명 관리는 호출자가 담당한다. */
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

export function createSavingsRecordsApi(getAccessToken: () => string | null) {
  async function request<T>(path: string, init: RequestInit): Promise<T> {
    const token = getAccessToken()
    if (!token) throw new Error('로그인이 필요합니다.')
    const response = await fetch(`/api/savings/records${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    })
    if (!response.ok) throw new Error(`저축 요청 실패 (${response.status})`)
    const envelope: { isSuccess: boolean; data: T } = await response.json()
    if (!envelope.isSuccess || envelope.data == null)
      throw new Error('저축 응답을 확인할 수 없습니다.')
    return envelope.data
  }

  function payload(input: RecordInput) {
    const amount = Number(input.amount)
    if (!Number.isSafeInteger(amount) || amount <= 0 || !input.date)
      throw new Error('저축 금액과 날짜를 확인해 주세요.')
    return JSON.stringify({ amount, savedOn: input.date })
  }

  return {
    preview: (input: RecordInput) =>
      request<RecordPreview>('/preview', {
        method: 'POST',
        body: payload(input),
      }),
    create: (input: RecordInput) =>
      request<CreatedRecord>('', { method: 'POST', body: payload(input) }),
    cancel: (id: number) => {
      if (!Number.isSafeInteger(id) || id <= 0)
        throw new Error('저축 기록을 확인할 수 없습니다.')
      return request<CancelledRecord>(`/${id}`, { method: 'DELETE' })
    },
  }
}
