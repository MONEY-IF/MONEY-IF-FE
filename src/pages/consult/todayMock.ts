// 서버가 기억할 값을 대신하는 목 데이터. 새로고침하면 이어가는 대화에 있는 것만 남는다
import { loadChat } from './chatStorage'
import { FUNDS, withPlan, type Plan } from './consultMock'
import type { Decision } from './decisionMock'
import type { Verdict } from './judgeMock'

/** 오늘 받은 판정과 내가 한 결정 */
type TodayVerdict = {
  item: string
  amount: number
  decision?: Decision['kind']
}

const saved = loadChat()
const last = saved?.rounds[saved.rounds.length - 1]
if (last) {
  FUNDS.balance = last.balance
  FUNDS.plans = last.plans
}

export const today: TodayVerdict[] = (saved?.rounds ?? []).flatMap(
  ({ verdict }) =>
    verdict ? [{ item: verdict.item, amount: verdict.amount }] : [],
)

/** 하루에 3번까지 물어볼 수 있다 */
export const isUsedUp = () => today.length >= 3

/** 판정이 나오면 잔액과 함께 기억한다 */
export function recordVerdict({ item, amount }: Verdict, balance: number) {
  today.push({ item, amount })
  FUNDS.balance = balance
}

/** 예정지출을 적고 바뀐 일정을 돌려준다 */
export function addPlan(plan: Plan): Plan[] {
  FUNDS.plans = withPlan(FUNDS.plans, plan)
  return FUNDS.plans
}

/** 마지막 판정에 대한 결정을 기억한다 */
export function recordDecision(decision: Decision) {
  today[today.length - 1].decision = decision.kind
  if (decision.kind === 'buy' && decision.deduct)
    FUNDS.balance -= decision.amount
}
