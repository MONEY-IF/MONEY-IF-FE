// 결정 저장 API가 나올 때까지 쓰는 목 데이터
import { failOnce } from './failMock'

export type Decision =
  /** deduct면 통장 잔액에서 바로 뺀다 */
  | { kind: 'buy'; amount: number; deduct: boolean }
  /** save면 예정지출에 넣는다 */
  | { kind: 'plan'; amount: number; date: string; save: boolean }
  | { kind: 'later'; date: string }
  | { kind: 'skip' }

const REWARD = 10
// 하루에 몇 번까지 주는지는 정책 확인이 필요하다. 다 받은 화면을 볼 수 있게 3번으로 둔다
let rewardsLeft = 3

/** 정한 것을 한마디로. 예정지출(plan)로 정한 것은 아직 몰라서 비워 둔다 */
export const RESULTS = {
  buy: '샀어',
  later: '미뤘어',
  skip: '안 샀어',
  plan: '',
}

/** 결정을 저장하고 받은 도토리 수를 돌려준다. 오늘 받을 만큼 받았으면 0 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function saveDecision(_: Decision): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  failOnce('save')
  if (rewardsLeft === 0) return 0
  rewardsLeft -= 1
  return REWARD
}

/** 미뤄 둔 고민에 다시 답한 것을 저장한다. 도토리는 처음 결정할 때만 준다 */
export async function saveAgain() {
  await new Promise((resolve) => setTimeout(resolve, 400))
  failOnce('save')
}
