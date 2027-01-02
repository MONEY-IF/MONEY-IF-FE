import { useNavigate } from 'react-router'
import logo from '../../assets/auth/logo.svg'
import Button from '../../components/common/Button'
import Moa from '../../components/moa/Moa'
import Room, { type RoomItem } from '../../components/room/Room'
import { useWide } from '../../hooks/useWide'
import { transition } from '../consult/transition'
import AuthRoom from './AuthRoom'
import KakaoButton from './KakaoButton'
import './WelcomePage.css'

const ROOM: RoomItem[] = [
  ['wall-floor', 0, 0, 390, 844],
  ['garland', -67, 420, 162, 40],
  ['rug', 30, 612, 330, 84],
  ['sofa', 290, 492, 114, 94],
  ['table', 6, 522, 82, 98],
  ['basket', 312, 646, 74, 56],
  ['plant', 20, 652, 50, 78],
]

/** 첫 소개 (1-1). 로그인하지 않은 사람이 처음 보는 화면 */
function WelcomePage() {
  const navigate = useNavigate()
  const wide = useWide()

  return (
    <main className="welcome">
      {wide && <AuthRoom moa="center" stage="adult" />}
      <div className="welcome__intro">
        <h1>
          <img src={logo} alt="money:if" />
        </h1>
        <p>
          ‘MoA’와 함께, <br />더 나은 <b>저축</b>과 <b>소비</b>를
        </p>
      </div>
      {!wide && (
        <div className="welcome__scene">
          <div className="welcome__room">
            <Room items={ROOM} />
            <div className="welcome__moa">
              <Moa stage="adult" />
            </div>
          </div>
        </div>
      )}
      <div className="welcome__start">
        <div className="welcome__buttons">
          <KakaoButton className="auth-button auth-button--dark" />
          <Button
            className="auth-button auth-button--line welcome__email"
            onClick={() =>
              transition('open', () => navigate('/signup-preview'))
            }
          >
            이메일로 시작하기
          </Button>
        </div>
        <button
          type="button"
          className="welcome__login"
          onClick={() => transition('open', () => navigate('/login'))}
        >
          이미 계정이 있어? <b>로그인하기</b>
        </button>
      </div>
    </main>
  )
}

export default WelcomePage
