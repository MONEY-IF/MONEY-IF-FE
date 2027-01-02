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
// 이번 결정으로 시작 가이드를 다 끝냈는지는 서버가 안다. 그때까지는 주소에 ?guide를 붙이면 처음 한 번 준다
let guideReward = new URLSearchParams(location.search).has('guide') ? 20 : 0

/** 정한 것을 한마디로. 예정지출(plan)로 정한 것은 아직 몰라서 비워 둔다 */
export const RESULTS = {
  buy: '샀어',
  later: '미뤘어',
  skip: '안 샀어',
  plan: '',
}

/** 결정을 저장하고 판정과 시작 가이드로 받은 도토리 수를 돌려준다. 못 받았으면 0 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function saveDecision(_: Decision) {
  await new Promise((resolve) => setTimeout(resolve, 400))
  failOnce('save')
  const acorns = rewardsLeft > 0 ? REWARD : 0
  if (acorns) rewardsLeft -= 1
  const guideAcorns = guideReward
  guideReward = 0
  return { acorns, guideAcorns }
}

/** 미뤄 둔 고민에 다시 답한 것을 저장한다. 도토리는 처음 결정할 때만 준다 */
export async function saveAgain() {
  await new Promise((resolve) => setTimeout(resolve, 400))
  failOnce('save')
}
