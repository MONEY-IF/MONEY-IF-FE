import type { ReactNode } from 'react'
import Moa, { type MoaMotion, type MoaStage } from '../moa/Moa'
import Room, { type RoomItem } from '../room/Room'
import SignupSteps from '../signup-steps/SignupSteps'
import SpeechBubble from '../speech-bubble/SpeechBubble'
import './RoomScreen.css'

// 첫 소개와 가입 화면의 방은 가구가 다 놓여 있다 (가입한 뒤 처음 받는 방과 다르다)
const FURNITURE: RoomItem[] = [
  ['wall-floor', 0, 0, 390, 844],
  ['garland', -67, 420, 162, 40],
  ['rug', 30, 612, 330, 84],
  ['sofa', 290, 492, 114, 94],
  ['table', 6, 522, 82, 98],
  ['basket', 312, 646, 74, 56],
  ['plant', 20, 652, 50, 78],
]

// 벽에 걸린 가구. 시트가 작아서 벽이 넓게 보이는 화면에만 놓는다
const WALL_FURNITURE: RoomItem[] = [
  ['wall-floor', 0, 0, 390, 844],
  ['window-curtain', 22, 253, 132, 156],
  ['frame', 208, 308, 56, 74],
  ['shelf', 296, 326, 92, 150],
  ...FURNITURE.slice(1),
]

type RoomScreenProps = {
  /** 시트 왼쪽 위 간판에 쓰는 화면 제목 */
  title: string
  /** 가입 진행 단계에서 몇 번째인지. 넣으면 화면 위에 진행 단계가 보인다 */
  step?: number
  /** 모아가 하는 말. 줄을 바꾸려면 \n을 넣는다 */
  line?: string
  /** 모아의 성장 단계 */
  stage?: MoaStage
  /** 모아가 할 동작. 비우면 숨만 쉰다 */
  motion?: MoaMotion
  /** 벽에 창문, 액자, 책장도 놓을지. 자리가 모자라면 창문과 액자는 저절로 숨는다 */
  showWall?: boolean
  /** 시트 안에 넣을 내용 */
  children: ReactNode
}

/** 위에는 모아의 방, 아래에는 흰 시트가 있는 화면. 시트가 커지면 방이 그만큼 위로 올라간다 */
function RoomScreen({
  title,
  step,
  line,
  stage = 'baby',
  motion,
  showWall = false,
  children,
}: RoomScreenProps) {
  return (
    <main
      className={`room-screen ${step ? 'room-screen--steps' : ''} ${line ? '' : 'room-screen--quiet'}`}
    >
      <div className="room-screen__scene">
        {step && (
          <div className="room-screen__steps">
            <SignupSteps current={step} />
          </div>
        )}
        <div className="room-screen__room">
          <Room items={showWall ? WALL_FURNITURE : FURNITURE} />
          <div className="room-screen__moa">
            <Moa stage={stage} motion={motion} />
          </div>
          {line && (
            <div className="room-screen__talk">
              <SpeechBubble text={line} />
            </div>
          )}
        </div>
      </div>
      <div className="room-screen__sheet">
        <h1 className="room-screen__title">{title}</h1>
        {children}
      </div>
    </main>
  )
}

export default RoomScreen
