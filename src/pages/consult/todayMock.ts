// 서버가 기억할 값을 대신하는 목 데이터. 잔액과 일정은 브라우저에 저장하고, 오늘 받은 판정은 새로고침하면 이어가는 대화에 있는 것만 남는다
import { loadChat } from './chatStorage'
import {
  FIRST_PLANS,
  FUNDS,
  indexOfPlan,
  withPlan,
  type Plan,
} from './consultMock'
import type { Decision } from './decisionMock'
import { failOnce } from './failMock'
import type { Verdict } from './judgeMock'

/** 오늘 받은 판정과 내가 한 결정 */
type TodayVerdict = {
  item: string
  amount: number
  decision?: Decision['kind']
}

/** API가 나오면 서버가 대신 기억한다. 로그아웃을 만들면 이것도 지운다 */
const FUNDS_KEY = 'consult-funds-v1'
/** 첫 판정을 끝냈는지 */
let firstDone = false
export const isFirstDone = () => firstDone

try {
  const kept = JSON.parse(localStorage.getItem(FUNDS_KEY) ?? 'null')
  if (kept) {
    Object.assign(FUNDS, kept.funds)
    firstDone = kept.firstDone
  }
} catch {
  // 저장이 막혔거나 읽을 수 없으면 처음 값으로 시작한다
}

/** 다음에 열었을 때 다시 안 적게 저장한다. 첫 판정이 나오기 전에 나가면 남기지 않는다 */
function saveFunds() {
  try {
    localStorage.setItem(FUNDS_KEY, JSON.stringify({ funds: FUNDS, firstDone }))
  } catch {
    // 저장이 막힌 브라우저
  }
}

const saved = loadChat()
const last = saved?.rounds[saved.rounds.length - 1]
if (last) {
  // 판정 전에 적던 잔액은 대화에만 둔다. 나가면 사라져야 한다
  FUNDS.plans = last.plans
  FUNDS.keep = last.keep
}

export const today: TodayVerdict[] = (saved?.rounds ?? []).flatMap(
  ({ verdict }) =>
    verdict ? [{ item: verdict.item, amount: verdict.amount }] : [],
)

/** 지금 하는 상담이 첫 판정인지 */
let first = !!last?.intro
export const isFirst = () => first

/** 첫 판정을 시작한다. 저축 목표 말고는 아직 적은 것이 없다 */
export function startFirst() {
  first = true
  today.length = 0
  FUNDS.balance = null
  FUNDS.keep = 0
  FUNDS.plans = FIRST_PLANS
}

/** 보통 상담을 시작한다 */
export function startConsult() {
  first = false
}

/** 다음 판정서 번호. 첫 판정이 아니면 어제까지 6번 받은 것으로 친다 */
export const nextNo = () => (first ? 1 : 7) + today.length

/** 하루에 물어볼 수 있는 횟수 */
export const MAX_A_DAY = 3
export const isUsedUp = () => today.length >= MAX_A_DAY

/** 판정이 나오면 잔액과 함께 기억한다 */
export function recordVerdict({ item, amount }: Verdict, balance: number) {
  today.push({ item, amount })
  FUNDS.balance = balance
  firstDone ||= first
  saveFunds()
}

/** 마지노선을 적는다 */
export function setKeep(keep: number) {
  FUNDS.keep = keep
}

/** 일정을 적거나 at 자리의 일정을 고치고, 바뀐 일정을 돌려준다 */
export function writePlan(plan: Plan, at?: number): Plan[] {
  FUNDS.plans = withPlan(FUNDS.plans, plan, at)
  if (!first) saveFunds()
  return FUNDS.plans
}

/** 구매 예정일에 한 대답 */
export type PlanAnswer =
  /** deduct면 통장 잔액에서 바로 뺀다 */
  | { kind: 'bought'; amount: number; deduct: boolean }
  | { kind: 'moved'; amount: number; date: string }
  | { kind: 'dropped' }

/** 구매 예정일이 된 예정지출을 정리한다. 날짜를 옮긴 게 아니면 일정에서 뺀다 */
export async function settlePlan(plan: Plan, answer: PlanAnswer) {
  await new Promise((resolve) => setTimeout(resolve, 400))
  failOnce('save')
  const at = indexOfPlan(plan)
  if (answer.kind === 'moved') {
    const { amount, date } = answer
    const [, month, day] = date.split('-').map(Number)
    writePlan(
      { ...plan, amount: -amount, date, when: `${month}/${day}` },
      at < 0 ? undefined : at,
    )
    return
  }
  FUNDS.plans = FUNDS.plans.filter((_, i) => i !== at)
  if (answer.kind === 'bought' && answer.deduct)
    FUNDS.balance = (FUNDS.balance ?? 0) - answer.amount
  saveFunds()
}

/** 마지막 판정에 대한 결정을 기억한다. same은 같은 소비라고 답한 적어 둔 일정 */
export function recordDecision(
  decision: Decision,
  item: string,
  same: Plan | null,
) {
  today[today.length - 1].decision = decision.kind
  if (decision.kind === 'buy' && decision.deduct)
    FUNDS.balance = (FUNDS.balance ?? 0) - decision.amount
  if (decision.kind === 'plan' && decision.save) {
    const { date, amount } = decision
    const [, month, day] = date.split('-').map(Number)
    const at = indexOfPlan(same)
    // 이미 적어 둔 일정이면 하나 더 넣지 않고 바꾼다
    writePlan(
      {
        kind: 'trip',
        name: item,
        when: `${month}/${day}`,
        amount: -amount,
        date,
      },
      at < 0 ? undefined : at,
    )
  }
  // 첫 판정이 끝났다. 다음부터는 보통 상담이다
  first = false
  saveFunds()
}
