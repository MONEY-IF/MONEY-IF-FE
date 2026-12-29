/** 서버 명세와 같이 달성률은 0~100% 범위에서 표시한다. */
export function savingsProgress(saved: number, goal: number): number {
  if (goal <= 0) return 0
  return Math.min(100, Math.max(0, Math.floor((saved / goal) * 100)))
}
