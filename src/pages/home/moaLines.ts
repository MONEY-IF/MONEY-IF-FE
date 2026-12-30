import type { MoaGrowth } from './homeMock'

/** 홈에서 모아가 하는 말. 상태마다 정해진 말을 쓴다 (기능명세서 COM-05) */
export const MOA_LINES: Record<MoaGrowth['condition'], string> = {
  healthy: '오늘도 도토리를\n모으러 왔구나!',
  tired: '조금만 더 모으면\n다시 힘이 날 거야!',
  dirty: '기다리고 있었어!\n다시 시작해 볼까?',
}

/** 저축 목표를 아직 정하지 않았을 때 */
export const NO_GOAL_LINE = '준비되면 말해 줘!\n천천히 해도 괜찮아'

/** 처음 온 날. 첫 저축을 기록하기 전까지 이 말을 한다 */
export const WELCOME_LINE = '어서 와!\n미션부터 같이 해 볼까?'

/** 저축일 당일. 목표를 다 채운 달과 쉬는 달에는 하지 않는다 */
export const SAVING_DAY_LINE =
  '오늘이 저축하는 날이야!\n오늘까지 넣어야 이번 달 저축에 들어가'

/** 소비 상담 안내. 누르면 소비 상담으로 간다 */
export const CONSULT_HINT = '사고 싶은 게 생겼어?'
