import { useWide } from '../../hooks/useWide'
import AuthRoom from '../../pages/auth/AuthRoom'
import Button from '../common/Button'
import Moa, { type MoaMotion, type MoaStage } from '../moa/Moa'
import Room, { type RoomItem } from '../room/Room'
import SpeechBubble from '../speech-bubble/SpeechBubble'
import './StatusScreen.css'

export type StatusKind =
  | 'loading'
  | 'slow'
  | 'retrying'
  | 'offline'
  | 'server'
  | 'failed'
  | 'notFound'
  | 'maintenance'

type Status = {
  title: string
  /** 없으면 움직이는 점 세 개를 보여준다 */
  detail?: string
  /** 모아가 하는 말 */
  line: string
  /** PC에서 모아가 하는 말. PC 시안이 있는 화면에만 적는다 */
  pcLine?: string
  /** 아래 버튼. 없으면 기다리기만 하는 화면이다 */
  button?: string
}

const STATUS: Record<StatusKind, Status> = {
  loading: { title: '불러오고 있어', line: '잠깐만 기다려 줘!' },
  slow: { title: '조금 오래 걸리고 있어', line: '조금만 더 기다려 줘!' },
  retrying: {
    title: '다시 불러오고 있어',
    line: '잠깐만\n기다려 줘!',
    button: '다시 불러오는 중',
  },
  offline: {
    title: '인터넷이 끊겼어',
    detail: '다시 연결되면 눌러 줘',
    line: '와이파이나 데이터를\n확인해 줄래?',
    button: '다시 시도',
  },
  server: {
    title: '서버에 문제가 생겼어',
    detail: '잠시 후에 다시 시도해 줘',
    line: '얼른 고쳐볼게,\n조금만 기다려 줘!',
    button: '다시 시도',
  },
  failed: {
    title: '불러오지 못했어',
    detail: '적어 둔 기록은 그대로 있어',
    line: '한 번만 더\n해 볼까?',
    button: '다시 시도',
  },
  notFound: {
    title: '여긴 아무것도 없어',
    detail: '없는 주소거나 옮겨진 화면이야',
    line: '여기가 어디지?\n같이 집으로 가자!',
    pcLine: '같이 집으로 가자!',
    button: '모아의 집으로',
  },
  maintenance: {
    title: '잠깐 고치고 있어',
    detail: '새벽 2시부터 4시까지 점검해',
    line: '졸리다...\n조금만 쉬고 다시 와!',
    pcLine: '조금만 쉬고 다시 와!',
    button: '다시 시도',
  },
}

// 글꼴은 화면에 나온 글자만 그때그때 받아온다. 인터넷이 끊긴 뒤에는 받을 수 없으니
// 앱을 열 때 오류 화면의 글자를 미리 받아둔다
for (const kind of ['offline', 'server', 'failed', 'retrying'] as const) {
  const { title, detail = '', line, button } = STATUS[kind]
  document.fonts.load('24px Jua', title + button)
  document.fonts.load("500 14px 'IBM Plex Sans KR'", detail)
  document.fonts.load("600 14px 'IBM Plex Sans KR'", line)
}

const SLEEP: Record<MoaStage, MoaMotion> = {
  baby: 'b-sleep',
  kid: 'k-sleep',
  teen: 's-sleep',
  adult: 'sleep',
}

const room = (window: RoomItem): RoomItem[] => [
  ['wall-floor', 0, 0, 390, 844],
  window,
  ['frame', 208, 308, 56, 74],
  ['shelf', 296, 327, 92, 150],
  ['garland', -67, 420, 162, 40],
  ['rug', 30, 612, 330, 84],
  ['sofa', 290, 492, 114, 94],
  ['table', 6, 522, 82, 98],
  ['basket', 312, 646, 74, 56],
  ['plant', 20, 652, 50, 78],
]

const DAY = room(['window-curtain', 22, 253, 132, 156])
const NIGHT = room(['window-night', 22, 253, 132, 156])

const dots = (
  <i className="status-dots" aria-hidden="true">
    <b />
    <b />
    <b />
  </i>
)

type StatusScreenProps = {
  kind: StatusKind
  /** 안내판의 작은 글을 바꿀 때. 점검 시간처럼 그때그때 다른 내용에 쓴다 */
  detail?: string
  /** 모아의 성장 단계 */
  stage?: MoaStage
  /** 아래 버튼을 눌렀을 때 */
  onAction?: () => void
}

/** 불러오는 중, 오류, 404, 서버 점검처럼 화면 전체로 알리는 안내. kind를 바꾸면 글만 부드럽게 바뀐다 */
export default function StatusScreen({
  kind,
  detail,
  stage = 'kid',
  onAction,
}: StatusScreenProps) {
  const status = STATUS[kind]
  const note = detail ?? status.detail
  const resting = kind === 'maintenance'
  const motion = resting ? SLEEP[stage] : undefined
  const wide = useWide() && status.pcLine !== undefined

  return (
    <main
      className="status-screen"
      data-stage={stage}
      data-wide={wide || undefined}
    >
      {wide ? (
        <AuthRoom
          moa="center"
          stage={stage}
          motion={motion}
          line={status.pcLine}
        />
      ) : (
        <div className="status-screen__scene">
          <Room items={resting ? NIGHT : DAY} />
          <div className="status-screen__moa">
            <Moa stage={stage} motion={motion} />
          </div>
          <div className="status-screen__talk">
            <SpeechBubble key={status.line} text={status.line} />
          </div>
        </div>
      )}

      <div className="status-screen__board" role="status">
        <svg viewBox="0 0 170 44" aria-hidden="true">
          <path d="M3 43L85 7L167 43" />
          <circle cx="85" cy="7" r="7" />
        </svg>
        <div key={kind}>
          <h1>{status.title}</h1>
          {note ? <p>{note}</p> : dots}
        </div>
      </div>

      {status.button && (
        <Button
          className="status-screen__button"
          // disabled로 끄면 누른 버튼이 포커스를 잃는다
          aria-disabled={kind === 'retrying' || undefined}
          onClick={kind === 'retrying' ? undefined : onAction}
        >
          {status.button}
          {kind === 'retrying' && dots}
        </Button>
      )}
    </main>
  )
}
