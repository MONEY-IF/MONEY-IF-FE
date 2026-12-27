import NavMenu, { type NavTab } from '../../components/nav/NavMenu'
import SpeechBubble from '../../components/speech-bubble/SpeechBubble'
import GoalCard from './GoalCard'
import HomeCounters from './HomeCounters'
import type { HomeData } from './homeMock'
import HomeRoom from './HomeRoom'
import HomeShortcuts from './HomeShortcuts'
import LevelSign from './LevelSign'
import { CONSULT_HINT, MOA_LINES } from './moaLines'
import { useHomeBubble } from './useHomeBubble'
import './HomePage.css'

/** 홈에서 갈 수 있는 곳 */
export type HomeLink =
  | NavTab
  | 'storage'
  | 'acorn-guide'
  | 'goal'
  | 'growth'
  | 'notifications'
  | 'letters'
  | 'missions'
  | 'record'

type HomePageProps = {
  data: HomeData
  /** 버튼을 눌렀을 때. 페이지 이동 도구(#13)가 들어오면 여기서 이동한다 */
  onOpen: (to: HomeLink) => void
}

/** 모아의 집. 방 위에 저축 목표, 레벨 간판, 바로가기, 말풍선을 놓는다 */
function HomePage({ data, onOpen }: HomePageProps) {
  const { goal, counters, growth, news, canConsult } = data
  const { showMoa, showHint, holdProps } = useHomeBubble(canConsult)

  return (
    <>
      <main className="home" aria-label="모아의 집">
        <div className="home__screen">
          <div className="home__scene">
            <HomeRoom condition={growth.condition} />
            {/* 모아 자리. 모아 컴포넌트(#16)가 병합되면 이 안에 넣는다 */}
            <div className="home__moa" />
            <div className="home__talk">
              <SpeechBubble
                text={MOA_LINES[growth.condition]}
                visible={showMoa}
              />
            </div>
          </div>

          <div className="home__status">
            <HomeCounters
              {...counters}
              onOpenStorage={() => onOpen('storage')}
              onOpenAcornGuide={() => onOpen('acorn-guide')}
            />
            <GoalCard {...goal} onClick={() => onOpen('goal')} />
            <LevelSign {...growth} onClick={() => onOpen('growth')} />
          </div>

          <div className="home__shortcuts">
            <HomeShortcuts
              {...news}
              onOpenNotifications={() => onOpen('notifications')}
              onOpenSavingDay={() => onOpen('goal')}
              onOpenLetters={() => onOpen('letters')}
              onOpenMissions={() => onOpen('missions')}
            />
          </div>

          <div className="home__hint" {...holdProps}>
            <SpeechBubble
              text={CONSULT_HINT}
              visible={showHint}
              onClick={() => onOpen('consult')}
            />
          </div>
        </div>
      </main>
      <NavMenu
        current="home"
        onSelect={(tab) => tab !== 'home' && onOpen(tab)}
        onRecord={() => onOpen('record')}
      />
    </>
  )
}

export default HomePage
