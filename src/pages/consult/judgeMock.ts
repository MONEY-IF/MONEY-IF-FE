// 판정 API가 나올 때까지 쓰는 목 계산. 시안 그래프와 같은 규칙으로 하루씩 통장 잔액을 계산한다.
import { FUNDS, indexOfPlan, TODAY, type Ask, type Plan } from './consultMock'
import { addDays, daysBetween, monthDay } from './dates'
import { failOnce } from './failMock'
import { formatWon, shortWon, wonParts } from './formatWon'
import { KIND_ICONS, type PlanIcon } from './plan/planIcons'
import { isFirst, nextNo } from './todayMock'

/** 판정 4단계: 안전, 저축 침범, 마지노선 침범, 잔액 부족 */
export type VerdictLevel = 'safe' | 'savings' | 'line' | 'short'

/** 계산에 쓴 값 한 줄. 금액이 null이면 멈춘 저축, 아이콘은 일정에서 온 값에만 있다 */
export type UsedValue = {
  label: string
  amount: number | null
  icon?: PlanIcon
}

/** 이대로 사면 바뀌는 것 한 줄. from은 바뀌기 전 값, unit은 값 뒤에 연하게 쓰는 말 */
export type Effect = {
  label: string
  value: string
  from?: string
  unit?: string
}

export type Verdict = {
  level: VerdictLevel
  /** 판정서 번호와 날짜 */
  no: string
  date: string
  item: string
  amount: number
  /** 저축 지키며 쓸 수 있는 돈 */
  available: number
  /** 마지노선. 통장에 꼭 남길 돈 */
  keep: number
  /** 이대로 사면 바뀌는 것 */
  effects: Effect[]
  /** 판정한 날(0번째)부터 하루씩의 통장 잔액. 마지노선 침범과 잔액 부족의 buy는 저축을 멈췄을 때다 */
  forecast: {
    buyDate: string
    skip: number[]
    buy: number[]
    /** 돈이 들어오는 날. 며칠째인지 */
    paydays: number[]
  }
  /** 샀을 때 잔액이 가장 적은 날. left가 -면 그만큼 모자란다 */
  low: { date: string; left: number }
  /** 샀을 때 통장이 0원이 되는 첫날 */
  emptyDate: string | null
  /** low 날짜까지 들어오고 나가는 돈 */
  moneyIn: UsedValue[]
  moneyOut: UsedValue[]
  /** low 다음에 들어오는 돈. 없으면 null */
  nextIncome: { label: string; date: string } | null
  /** 다른 방법. 안전이면 비어 있다 */
  others: Other[]
}

export type Other = {
  title: string
  detail: string
  /** 줄어드는 저축. 0이면 저축 그대로 */
  savingCut: number
  effects: Verdict['effects']
  /** 이걸로 결정하면 살 금액과 날짜 */
  pick: { amount: number; date: string }
}

const planOf = (kind: Plan['kind']) => FUNDS.plans.find((p) => p.kind === kind)
const amountOf = (kind: Plan['kind']) => Math.abs(planOf(kind)?.amount ?? 0)
const LAST_DAY = daysBetween(TODAY, '2027-02-12')
const DAYS = Array.from({ length: LAST_DAY + 1 }, (_, day) =>
  addDays(TODAY, day),
)

/** 계산할 수 있는 마지막 날 */
export const LAST_DATE = DAYS[LAST_DAY]

/**
 * 그날 들어오거나 나가는 일정인지. 31일로 적었는데 30일까지만 있는 달이면 그달 마지막 날로 본다.
 * 매달 하는 것 중 오늘 것은 이미 통장 잔액에 들어 있다
 */
const isOn = (plan: Plan, date: string) => {
  if (!plan.day) return plan.date === date
  const day = Number(date.slice(8))
  const lastDay = addDays(date, 1).endsWith('-01')
  return date !== TODAY && (day === plan.day || (lastDay && day < plan.day))
}
const incomesOn = (date: string) =>
  FUNDS.plans.filter((p) => p.kind === 'income' && isOn(p, date))
const isPayday = (date: string) => incomesOn(date).length > 0
/** 그날 들어오는 돈의 이름. 같은 날이면 '월급, 용돈' */
const incomeNames = (date: string) =>
  incomesOn(date)
    .map((p) => p.name)
    .join(', ')
const savingOn = (date: string) => {
  if (!date.endsWith('-15')) return 0
  return date === '2026-11-15'
    ? (planOf('saving')?.thisMonth ?? 0)
    : amountOf('saving')
}

type Scenario = {
  balance: number
  saving: boolean
  /** 날짜나 매달 며칠이 정해진 일정 */
  plans: Plan[]
  buy?: { date: string; amount: number }
}

function balances({ balance, saving, plans, buy }: Scenario): number[] {
  const living = amountOf('living')
  let left = balance
  return DAYS.map((date, day) => {
    if (day > 0) left -= living
    if (saving) left -= savingOn(date)
    for (const plan of plans) if (isOn(plan, date)) left += plan.amount
    if (date === buy?.date) left -= buy.amount
    return left
  })
}

/** 앞말에 맞는 조사를 붙인다. 월급이, 알바비가. 한글로 끝나지 않으면 받침이 없는 것으로 친다 */
export function withParticle(word: string, [closed, open]: [string, string]) {
  const last = word.charCodeAt(word.length - 1) - 0xac00
  return word + (last >= 0 && last < 11_172 && last % 28 ? closed : open)
}

/** 이번 달 22일, 다음 달 9일. 그보다 멀면 1월 9일 */
function dayFromNow(date: string) {
  const [year, month] = date.split('-').map(Number)
  const [nowYear, nowMonth] = TODAY.split('-').map(Number)
  const months = (year - nowYear) * 12 + month - nowMonth
  if (months > 1) return monthDay(date)
  return `${months ? '다음' : '이번'} 달 ${Number(date.slice(8))}일`
}

function effectsOf(
  level: VerdictLevel,
  low: Verdict['low'],
  over: number,
): Verdict['effects'] {
  // 첫 판정에서는 목표 물건 대신 저축일을 보여준다
  const first = isFirst()
  const saving = amountOf('saving')
  // 저축과 목표 날짜는 시안 예시 그대로라 금액을 바꾸면 맞지 않을 수 있다
  if (level === 'safe')
    return [
      { label: '이번 달 저축', value: shortWon(saving), unit: '유지' },
      first
        ? { label: '저축일', value: '11/15', unit: '유지' }
        : { label: '노트북 목표', value: '12/15', unit: '유지' },
      { label: '다음 달 모아', value: '건강한 상태 유지' },
    ]
  if (level === 'savings')
    return [
      {
        label: '이번 달 저축',
        from: shortWon(saving),
        value: shortWon(Math.max(0, saving - over)),
      },
      ...(first
        ? []
        : [{ label: '노트북 목표', from: '12/15', value: '1/15' }]),
      { label: '다음 달 모아', value: '지금 그대로' },
    ]
  const [value, unit] = wonParts(Math.abs(low.left))
  return [
    { label: '이번 달/다음 달 저축', value: '멈춤' },
    {
      label: `${dayFromNow(low.date)}에 ${level === 'line' ? '남는' : '모자란'} 돈`,
      value,
      unit,
    },
    { label: '다음 달 모아', value: '지금 그대로' },
  ]
}

/** same은 이번 소비와 같다고 답한 예정지출. 빼고 한 번만 계산한다 */
export function calculate(
  ask: Ask,
  balance: number,
  same: Plan | null,
): Omit<Verdict, 'others'> {
  const amount = ask.amount ?? 0
  const { keep } = FUNDS
  // 그래프보다 먼 날에 사면 마지막 날에 사는 것으로 계산한다
  const buyDay = Math.min(daysBetween(TODAY, ask.date), LAST_DAY)
  const buy = { date: DAYS[buyDay], amount }
  const sameAt = indexOfPlan(same)
  const plans = FUNDS.plans.filter((_, i) => i !== sameAt)
  const base = { balance, saving: true, plans }

  const lowest = (list: number[]) => Math.min(...list.slice(buyDay))
  const skip = balances(base)
  const kept = balances({ ...base, buy })
  const paused = balances({ ...base, saving: false, buy })

  let level: VerdictLevel = 'short'
  if (lowest(paused) >= 0) level = 'line'
  if (lowest(paused) >= keep) level = 'savings'
  if (lowest(kept) >= keep) level = 'safe'

  const saving = level === 'safe' || level === 'savings'
  const result = saving ? kept : paused
  const lowDay = result.indexOf(lowest(result), buyDay)
  const low = { date: DAYS[lowDay], left: result[lowDay] }
  const available = Math.max(0, lowest(skip) - keep)
  const emptyDay = result.findIndex((left) => left <= 0)

  const until = DAYS.slice(0, lowDay + 1)
  const paydays = until.filter(isPayday)
  const savings = until.map(savingOn).filter(Boolean)
  const savingName = planOf('saving')?.name ?? ''
  // 매달 들어오는 돈이 있으면 31일 안에 온다. 한 번만 들어오는 돈뿐이면 없을 수 있다
  const nextPayday = Array.from({ length: 31 }, (_, day) =>
    addDays(low.date, day + 1),
  ).find(isPayday)

  const moneyOut: UsedValue[] = [{ label: ask.item, amount }]
  if (saving && savings.length > 0)
    moneyOut.push({
      label: `${savingName}${savings.length > 1 ? ` ${savings.length}번` : ''}`,
      amount: savings.reduce((sum, won) => sum + won, 0),
      icon: KIND_ICONS.saving,
    })
  for (const plan of plans) {
    const times = until.filter((date) => isOn(plan, date)).length
    if (plan.kind === 'income' || times === 0) continue
    moneyOut.push({
      label: plan.date
        ? `${monthDay(plan.date)} ${plan.name}`
        : `${plan.name}${times > 1 ? ` ${times}번` : ''}`,
      amount: -plan.amount * times,
      icon: plan.icon ?? KIND_ICONS[plan.kind],
    })
  }
  if (lowDay > 0)
    moneyOut.push({
      label: `생활비 ${lowDay}일`,
      amount: amountOf('living') * lowDay,
      icon: KIND_ICONS.living,
    })
  if (!saving)
    moneyOut.push({ label: savingName, amount: null, icon: KIND_ICONS.saving })

  return {
    level,
    no: '0007',
    date: TODAY,
    item: ask.item,
    amount,
    available,
    keep,
    effects: effectsOf(level, low, amount - available),
    forecast: {
      buyDate: buy.date,
      skip,
      buy: result,
      paydays: DAYS.flatMap((date, day) => (isPayday(date) ? [day] : [])),
    },
    low,
    emptyDate: emptyDay < 0 ? null : DAYS[emptyDay],
    moneyIn: [
      { label: '통장 잔액', amount: balance },
      ...paydays.flatMap((date) =>
        incomesOn(date).map(({ name, amount, icon }) => ({
          label: `${Number(date.slice(5, 7))}월 ${name}`,
          amount,
          icon: icon ?? KIND_ICONS.income,
        })),
      ),
    ],
    moneyOut,
    nextIncome: nextPayday
      ? {
          label: `${Number(nextPayday.slice(5, 7))}월 ${incomeNames(nextPayday)}`,
          date: nextPayday,
        }
      : null,
  }
}

/** ask.date에 사면 어떻게 되는지. savingCut은 저축 침범일 때 줄어드는 저축 */
export type Outcome = { level: VerdictLevel; savingCut: number }

export function outcomeOn(
  ask: Ask,
  balance: number,
  same: Plan | null,
): Outcome {
  const { level, amount, available } = calculate(ask, balance, same)
  return { level, savingCut: level === 'savings' ? amount - available : 0 }
}

/** 저축을 지키며 살 수 있는 첫 월급날 */
export function safePayday(
  ask: Ask,
  balance: number,
  same: Plan | null,
): string | undefined {
  // ponytail: 그래프와 같은 3개월만 본다. 그 뒤의 잔액까지는 서버가 판단한다
  return DAYS.find(
    (date) =>
      date > ask.date &&
      isPayday(date) &&
      outcomeOn({ ...ask, date }, balance, same).level === 'safe',
  )
}

/** 저축을 지키며 살 수 있는 금액, 안전해지는 첫 월급날, 저축을 줄이는 방법 순서 */
export function findOthers(
  ask: Ask,
  balance: number,
  same: Plan | null,
): Other[] {
  const { level, available, low, amount, effects } = calculate(
    ask,
    balance,
    same,
  )
  if (level === 'safe') return []
  const kept = { savingCut: 0, effects: effectsOf('safe', low, 0) }
  const others: Other[] = []

  if (available > 0)
    others.push({
      title: `${formatWon(available)} 안에서 사기`,
      detail: '조금 더 싼 걸로 골라 봐',
      ...kept,
      pick: { amount: available, date: ask.date },
    })
  const payday = safePayday(ask, balance, same)
  if (payday)
    others.push({
      title: `${monthDay(payday)}에 사기`,
      detail: `${withParticle(incomeNames(payday), ['이', '가'])} 들어온 다음이야`,
      ...kept,
      pick: { amount, date: payday },
    })
  // 마지노선 침범과 잔액 부족은 저축을 멈춰도 안 되니 권하지 않는다
  if (level === 'savings')
    others.push({
      title: '저축을 줄이고 사기',
      detail:
        ask.date === TODAY
          ? '오늘 바로 살 수 있어'
          : `${monthDay(ask.date)}에 살 수 있어`,
      savingCut: amount - available,
      effects,
      pick: { amount, date: ask.date },
    })
  return others
}

export async function judge(
  ask: Ask,
  balance: number,
  same: Plan | null,
): Promise<Verdict> {
  await new Promise((resolve) => setTimeout(resolve, 1500))
  failOnce('judge')
  return {
    ...calculate(ask, balance, same),
    no: String(nextNo()).padStart(4, '0'),
    others: findOthers(ask, balance, same),
  }
}
