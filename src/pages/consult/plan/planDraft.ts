import type { Plan } from '../consultMock'
import { monthDay } from '../dates'
import { formatWon } from '../formatWon'
import type { PlanIcon } from './planIcons'

export const MAX_NAME = 20
export const MAX_AMOUNT = 999_999_999

/** 저장할 일정 하나. 매달이면 day, 한 번만이면 date가 있다 */
export type PlanEntry = {
  direction: 'out' | 'in'
  icon: PlanIcon
  name: string
  amount: number
} & ({ day: number } | { date: string })

/** 적는 중인 내용. 매달과 한 번만을 오가도 고른 날짜가 남게 둘 다 갖고 있는다 */
export type PlanDraft = {
  direction: 'out' | 'in'
  icon: PlanIcon | null
  name: string
  amount: number | null
  monthly: boolean
  day: number | null
  /** YYYY-MM-DD */
  date: string | null
}

export function toDraft(entry: PlanEntry): PlanDraft {
  const { direction, icon, name, amount } = entry
  return {
    direction,
    icon,
    name,
    amount,
    monthly: 'day' in entry,
    day: 'day' in entry ? entry.day : null,
    date: 'date' in entry ? entry.date : null,
  }
}

/** 다 적었으면 저장할 일정을, 아직이거나 금액이 너무 크면 null을 돌려준다 */
export function toEntry(draft: PlanDraft): PlanEntry | null {
  const { direction, icon, amount, monthly, day, date } = draft
  const name = draft.name.trim()
  if (!icon || !name || !amount || amount > MAX_AMOUNT) return null
  const base = { direction, icon, name, amount }
  if (monthly) return day ? { ...base, day } : null
  return date ? { ...base, date } : null
}

export function isSame(a: PlanEntry, b: PlanEntry): boolean {
  return JSON.stringify(toDraft(a)) === JSON.stringify(toDraft(b))
}

/** 저장 버튼 글자. 아직 못 정한 게 있으면 그걸 알려준다 */
export function submitLabel(
  draft: PlanDraft,
  mode: 'add' | 'edit' | 'upcoming',
): string {
  if (!draft.icon || !draft.name.trim()) return '아이콘이랑 이름을 정해 줘'
  if (mode === 'upcoming') return '적어 둘래'
  const entry = toEntry(draft)
  if (mode === 'edit')
    return entry ? `${formatWon(entry.amount)}으로 바꾸기` : '바꾸기'
  if (!entry) return '추가하기'
  const when = 'day' in entry ? `매달 ${entry.day}일` : monthDay(entry.date)
  return `${when}에 ${formatWon(entry.amount)} 추가하기`
}

/** 계산에 쓰는 일정으로 바꾼다 */
export function toPlan(entry: PlanEntry): Plan {
  const { direction, icon, name, amount } = entry
  const isIncome = direction === 'in'
  const base = {
    kind: isIncome ? ('income' as const) : ('trip' as const),
    icon,
    name,
    amount: isIncome ? amount : -amount,
  }
  if ('day' in entry)
    return { ...base, when: `매달 ${entry.day}일`, day: entry.day }
  const [, month, day] = entry.date.split('-').map(Number)
  return { ...base, when: `${month}/${day}`, date: entry.date }
}

/** 이 시트에서 적은 일정이면 고칠 수 있게 되돌린다 */
export function fromPlan(plan?: Plan): PlanEntry | undefined {
  if (!plan?.icon) return
  const base = {
    direction: plan.kind === 'income' ? ('in' as const) : ('out' as const),
    icon: plan.icon,
    name: plan.name,
    amount: Math.abs(plan.amount),
  }
  if (plan.date) return { ...base, date: plan.date }
  return plan.day ? { ...base, day: plan.day } : undefined
}
