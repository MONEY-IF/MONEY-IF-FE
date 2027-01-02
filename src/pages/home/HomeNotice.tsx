import { useEffect, useState } from 'react'
import rope from '../../assets/home/sign-rope.svg'
import Button from '../../components/common/Button'
import Moa from '../../components/moa/Moa'
import SpeechBubble from '../../components/speech-bubble/SpeechBubble'
import HomeRoom from './HomeRoom'
import './HomePage.css'
import './HomeNotice.css'

/** 이보다 빨리 끝나면 불러오는 중이라고 알리지 않는다 (깜빡임 방지) */
const LOADING_DELAY_MS = 1000

/** 불러오는 중 / 인터넷이 끊김 / 서버 문제 */
type NoticeKind = 'loading' | 'offline' | 'server'

const NOTICES: Record<
  NoticeKind,
  { title: string; detail?: string; line?: string }
> = {
  loading: { title: '불러오고 있어', line: '잠깐만 기다려 줘!' },
  offline: {
    title: '인터넷이 끊겼어',
    detail: '다시 연결되면 눌러 줘',
    line: '와이파이나 데이터를\n확인해 줄래?',
  },
  server: {
    title: '서버에 문제가 생겼어',
    detail: '잠시 후에 다시 시도해 줘',
    line: '얼른 고쳐볼게,\n조금만 기다려 줘!',
  },
}

// 글꼴은 화면에 나온 글자만 그때그때 받아온다. 인터넷이 끊긴 뒤에는 받을 수 없으니
// 앱을 열 때 이 화면의 글자를 미리 받아둔다
const { offline, server } = NOTICES
document.fonts.load('24px Jua', `${offline.title}${server.title}다시 시도`)
document.fonts.load(
  "600 14px 'IBM Plex Sans KR'",
  `${offline.detail}${offline.line}${server.detail}${server.line}`,
)

type HomeNoticeProps = {
  kind: NoticeKind
  /** [다시 시도]를 눌렀을 때. 하던 요청을 다시 보낸다 */
  onRetry?: () => void
}

/** 홈 데이터를 기다리거나 못 받았을 때 홈 대신 보여주는 화면. 방은 그대로 두고 간판으로 알린다 */
function HomeNotice({ kind, onRetry }: HomeNoticeProps) {
  const { title, detail, line } = NOTICES[kind]
  const isLoading = kind === 'loading'
  const [waited, setWaited] = useState(false)
  const shown = !isLoading || waited

  useEffect(() => {
    if (!isLoading) return
    const timer = setTimeout(() => setWaited(true), LOADING_DELAY_MS)
    return () => {
      clearTimeout(timer)
      setWaited(false) // [다시 시도]로 다시 불러올 때도 처음부터 센다
    }
  }, [isLoading])

  return (
    <main
      className={`home home--notice${isLoading ? ' home--loading' : ''}`}
      aria-label="모아의 집"
      aria-busy={isLoading}
    >
      <div className="home__screen">
        <div className="home__scene">
          <HomeRoom condition="healthy" />
          {/* 홈 데이터가 없어서 성장 단계를 모른다. 시안대로 꼬마 모아를 보여준다 */}
          <div className="home__moa">
            <Moa stage="kid" />
          </div>
          {line && (
            <div className="home__talk">
              <SpeechBubble text={line} visible={shown} />
            </div>
          )}
        </div>

        <div className="home-notice" role={isLoading ? 'status' : 'alert'}>
          {shown && (
            <div className="home-notice__sign">
              <img src={rope} alt="" />
              <p className="home-notice__title">{title}</p>
              {detail && <p className="home-notice__detail">{detail}</p>}
              {isLoading && (
                <span className="home-notice__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              )}
            </div>
          )}
        </div>

        {!isLoading && (
          <Button className="home-notice__retry" onClick={onRetry}>
            다시 시도
          </Button>
        )}
      </div>
    </main>
  )
}

export default HomeNotice
