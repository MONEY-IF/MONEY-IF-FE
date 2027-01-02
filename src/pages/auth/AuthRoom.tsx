import logo from '../../assets/nav/logo.svg'
import Moa, { type MoaMotion, type MoaStage } from '../../components/moa/Moa'
import Room, { type RoomItem } from '../../components/room/Room'
import SpeechBubble from '../../components/speech-bubble/SpeechBubble'
import './AuthRoom.css'

// 자리는 Figma 시안의 PC 방(상단 바 아래 1440 x 736)에서 잰 값이다
const CENTER: RoomItem[] = [
  ['wall-floor-wide', 0, 0, 1440, 736],
  ['window-curtain', 210, 4, 190, 224],
  ['shelf', 1148, 12, 135, 221],
  ['frame', 1024, 60, 80, 106],
  ['garland', 966, 1, 197, 49],
  ['rug', 449, 474, 539, 137],
  ['table', 282, 325, 128, 153],
  ['sofa', 1014, 297, 202, 166],
  ['plant', 224, 567, 82, 127],
  ['basket', 1094, 573, 121, 91],
]

/** 왼쪽에 게시판을 거는 화면. 가구와 모아가 오른쪽으로 비켜 있다 */
const RIGHT: RoomItem[] = [
  ['wall-floor-wide', 0, 0, 1440, 736],
  ['window-curtain', 647, 4, 190, 224],
  ['shelf', 1198, 12, 135, 221],
  ['frame', 1008, 60, 80, 106],
  ['garland', 928, 1, 231, 57],
  ['rug', 639, 508, 539, 137],
  ['table', 590, 329, 128, 153],
  ['sofa', 1128, 297, 202, 166],
  ['plant', 554, 601, 82, 127],
  ['basket', 1244, 573, 121, 91],
]

type AuthRoomProps = {
  /** 모아가 설 자리 */
  moa: 'center' | 'right'
  stage: MoaStage
  motion?: MoaMotion
  /** 모아가 하는 말. 줄을 바꾸려면 \n을 넣는다 */
  line?: string
}

/** PC 로그인·가입·404·점검 화면의 뒤. 상단 바와 창을 꽉 채우는 모아의 방 */
function AuthRoom({ moa, stage, motion, line }: AuthRoomProps) {
  return (
    <>
      <div className="auth-top">
        <img src={logo} alt="money:if" />
      </div>
      <div className="auth-room" data-moa={moa}>
        <div className="auth-room__scene">
          <Room items={moa === 'center' ? CENTER : RIGHT} />
          <div className="auth-room__moa">
            {line && (
              <div className="auth-room__talk" role="status">
                {/* 말이 바뀌면 새로 그려서 다시 떠오르게 한다 */}
                <SpeechBubble key={line} text={line} />
              </div>
            )}
            <Moa stage={stage} motion={motion} />
          </div>
        </div>
      </div>
    </>
  )
}

export default AuthRoom
