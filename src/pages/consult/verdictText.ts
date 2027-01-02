import { monthDay } from './dates'
import { formatWon } from './formatWon'
import { withParticle, type UsedValue, type Verdict } from './judgeMock'

/** 계산에 쓴 값의 합 */
export const total = (values: UsedValue[]) =>
  formatWon(values.reduce((sum, value) => sum + (value.amount ?? 0), 0))

/** 계산 내역 결론의 [제목, 설명] */
export function conclude(verdict: Verdict): [string, string] {
  const { level, low, emptyDate, keep, amount, available } = verdict
  const day = monthDay(low.date)
  const left = formatWon(Math.abs(low.left))
  const gap = formatWon(Math.abs(available - amount))
  const empty = emptyDate && `${monthDay(emptyDate)}엔 0원이 돼`

  switch (level) {
    case 'safe':
      return [`${day}에도 ${left}이 남아`, `꼭 남길 돈을 빼도 ${gap} 여유야`]
    case 'savings':
      return empty
        ? [empty, `꼭 남길 ${formatWon(keep)}이 모자라`]
        : [
            `${day}엔 ${left}이 남아`,
            `꼭 남길 돈이 ${formatWon(keep - low.left)} 모자라`,
          ]
    case 'line':
      return [`${day}엔 ${left}만 남아`, `꼭 남길 ${formatWon(keep)}보다 적어`]
    case 'short':
      return [empty ?? '', `${day}까지 ${left}이 모자라`]
  }
}

/** 돈이 모자랄 때, 그 뒤에 들어오는 돈을 알려준다 */
export function incomeNotice({ level, nextIncome }: Verdict) {
  if (!nextIncome || level === 'safe' || level === 'savings') return null
  return `${withParticle(nextIncome.label, ['은', '는'])} ${Number(nextIncome.date.slice(8))}일에 들어와`
}
