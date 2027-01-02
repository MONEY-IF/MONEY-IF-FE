import HomeCounters from '../../components/counters/HomeCounters'
import NavMenu, {
  type NavLink,
  type NavTab,
} from '../../components/nav/NavMenu'
import SpeechBubble from '../../components/speech-bubble/SpeechBubble'
import GoalCard from './GoalCard'
import type { HomeData } from './homeMock'
import HomeMoa from './HomeMoa'
import HomeRoom from './HomeRoom'
import HomeShortcuts from './HomeShortcuts'
import LevelSign from './LevelSign'
import MissionGuide from './MissionGuide'
import {
  CONSULT_HINT,
  MOA_LINES,
  NO_GOAL_LINE,
  SAVING_DAY_LINE,
  WELCOME_LINE,
} from './moaLines'
import NoGoalCard from './NoGoalCard'
import { useHomeBubble } from './useHomeBubble'
import { useMissionGuide } from './useMissionGuide'
import './HomePage.css'

/** 홈에서 갈 수 있는 곳 */
export type HomeLink =
  NavTab | NavLink | 'set-goal' | 'growth' | 'record' | 'start-guide'

type HomePageProps = {
  data: HomeData
  /** 버튼을 눌렀을 때. 어느 주소로 갈지는 HomeRoute가 정한다 */
  onOpen: (to: HomeLink) => void
}

/** 모아의 집. 방 위에 저축 목표, 레벨 간판, 바로가기, 말풍선을 놓는다 */
function HomePage({ data, onOpen }: HomePageProps) {
  const { goal, counters, growth, news, canConsult, startGuide, pcMenu } = data
  const guide = useMissionGuide(startGuide)
  const { showMoa, showHint, holdProps } = useHomeBubble(
    canConsult,
    guide.isOpen,
  )
  const { savingDay } = news
  const isFirst = startGuide !== null && !startGuide.recorded

  // 다른 미션이 없으면 시작 가이드로 바로 간다
  const openMissions = () =>
    onOpen(news.hasMission ? 'missions' : 'start-guide')

  // 뒤에 적은 것이 먼저다
  let line = MOA_LINES[growth.condition]
  if (savingDay?.status === 'TODAY') line = SAVING_DAY_LINE
  if (isFirst) line = WELCOME_LINE
  if (!goal) line = NO_GOAL_LINE

  return (
    <>
      <main className={`home home--${growth.stage}`} aria-label="모아의 집">
        <div className="home__screen">
          <div className="home__scene">
            <HomeRoom condition={growth.condition} />
            <HomeMoa stage={growth.stage} condition={growth.condition} />
            <div className="home__talk">
              <SpeechBubble text={line} visible={showMoa} />
            </div>
          </div>

          <div className="home__status">
            <HomeCounters
              {...counters}
              onOpenStorage={() => onOpen('storage')}
              onOpenAcornGuide={() => onOpen('acorn-guide')}
            />
            {goal ? (
              <GoalCard {...goal} onClick={() => onOpen('goal')} />
            ) : (
              <NoGoalCard onSetGoal={() => onOpen('set-goal')} />
            )}
            <LevelSign {...growth} onClick={() => onOpen('growth')} />
          </div>

          <div className="home__shortcuts">
            <HomeShortcuts
              {...news}
              hasMission={news.hasMission || startGuide !== null}
              onOpenNotifications={() => onOpen('notifications')}
              onOpenSavingDay={() => onOpen('goal')}
              onOpenLetters={() => onOpen('letters')}
              onOpenMissions={openMissions}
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
        {guide.isOpen && (
          <MissionGuide
            doneCount={guide.doneCount}
            row={savingDay ? 3 : 2}
            onStart={openMissions}
            onClose={guide.close}
          />
        )}
      </main>
      <NavMenu
        current="home"
        onSelect={(tab) => tab !== 'home' && onOpen(tab)}
        onRecord={() => onOpen(goal ? 'record' : 'set-goal')}
        info={{ ...counters, ...pcMenu }}
        onOpen={(to) => (to === 'missions' ? openMissions() : onOpen(to))}
      />
    </>
  )
}

export default HomePage
