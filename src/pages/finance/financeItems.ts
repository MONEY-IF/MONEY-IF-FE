import type { FinanceItem } from './financeMock'

export const incomesOf = (items: FinanceItem[]) =>
  items.filter((item) => item.direction === 'in')

/** 매달 나가는 돈 */
export const fixedExpensesOf = (items: FinanceItem[]) =>
  items.filter((item) => item.direction === 'out' && 'day' in item)

/** 날짜가 정해진, 한 번만 나가는 돈. 예정지출이라고 부른다 */
export const plannedExpensesOf = (items: FinanceItem[]) =>
  items.filter((item) => item.direction === 'out' && 'date' in item)

/** 매달 반복되는 것만 더한다 */
export const monthlyTotal = (items: FinanceItem[]) =>
  items.reduce((sum, item) => sum + ('day' in item ? item.amount : 0), 0)

/** 받침에 맞춰 을이나 를을 붙인다. 한글로 끝나지 않으면 를을 쓴다 */
export function withObject(name: string) {
  const code = name.charCodeAt(name.length - 1) - 0xac00
  const hasFinal = code >= 0 && code < 11172 && code % 28 > 0
  return `${name}${hasFinal ? '을' : '를'}`
}
