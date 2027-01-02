/** 서버 명세와 같이 달성률은 0~100% 범위에서 표시한다. */
export function savingsProgress(saved: number, goal: number): number {
  if (goal <= 0) return 0
  return Math.min(100, Math.max(0, Math.floor((saved / goal) * 100)))
}

/** 한 번에 기록할 수 있는 금액은 1원부터 999,999,999원이다. */
export function savingsAmountState(
  amount: string,
): 'empty' | 'zero' | 'valid' | 'tooLarge' {
  if (!amount) return 'empty'
  const value = Number(amount)
  if (!Number.isSafeInteger(value) || value > 999_999_999) return 'tooLarge'
  return value > 0 ? 'valid' : 'zero'
}
