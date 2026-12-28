import NavMenu, { type NavTab } from '../../components/nav/NavMenu'
import SpeechBubble from '../../components/speech-bubble/SpeechBubble'
import GoalCard from './GoalCard'
import HomeCounters from './HomeCounters'
import type { HomeData } from './homeMock'
import HomeRoom from './HomeRoom'
import HomeShortcuts from './HomeShortcuts'
import LevelSign from './LevelSign'
import {
  CONSULT_HINT,
  MOA_LINES,
  NO_GOAL_LINE,
  savingDayLine,
  WELCOME_LINE,
} from './moaLines'
import NoGoalCard from './NoGoalCard'
import StartGuideCard from './StartGuideCard'
import { useHomeBubble } from './useHomeBubble'
import './HomePage.css'

/** 홈에서 갈 수 있는 곳 */
export type HomeLink =
  | NavTab
  | 'storage'
  | 'acorn-guide'
  | 'goal'
  | 'set-goal'
  | 'growth'
  | 'notifications'
  | 'letters'
  | 'missions'
  | 'record'
  | 'start-guide'

type HomePageProps = {
  data: HomeData
  /** 버튼을 눌렀을 때. 페이지 이동 도구(#13)가 들어오면 여기서 이동한다 */
  onOpen: (to: HomeLink) => void
}

/** 모아의 집. 방 위에 저축 목표, 레벨 간판, 바로가기, 말풍선을 놓는다 */
function HomePage({ data, onOpen }: HomePageProps) {
  const { goal, counters, growth, news, canConsult, startGuide } = data
  // 상담 안내는 시작 가이드와 자리가 겹쳐서, 가이드가 끝난 뒤부터 보여준다
  const { showMoa, showHint, holdProps } = useHomeBubble(
    canConsult && !startGuide,
  )
  const { savingDay } = news
  const isFirst = startGuide !== null && !startGuide.recorded

  // 뒤에 적은 것이 먼저다
  let line = MOA_LINES[growth.condition]
  if (savingDay?.status === 'TODAY') line = savingDayLine(savingDay.endDate)
  if (isFirst) line = WELCOME_LINE
  if (!goal) line = NO_GOAL_LINE

  return (
    <>
      <main
        className={`home home--${growth.stage}${startGuide ? ' home--guide' : ''}`}
        aria-label="모아의 집"
      >
        <div className="home__screen">
          <div className="home__scene">
            <HomeRoom condition={growth.condition} />
            {/* 모아 자리. 모아 컴포넌트(#16)가 병합되면 이 안에 넣는다 */}
            <div className="home__moa" />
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
              onOpenNotifications={() => onOpen('notifications')}
              onOpenSavingDay={() => onOpen('goal')}
              onOpenLetters={() => onOpen('letters')}
              onOpenMissions={() => onOpen('missions')}
            />
          </div>

          {startGuide ? (
            <div className="home__guide">
              <StartGuideCard
                {...startGuide}
                onClick={() => onOpen('start-guide')}
              />
            </div>
          ) : (
            <div className="home__hint" {...holdProps}>
              <SpeechBubble
                text={CONSULT_HINT}
                visible={showHint}
                onClick={() => onOpen('consult')}
              />
            </div>
          )}
        </div>
      </main>
      <NavMenu
        current="home"
        onSelect={(tab) => tab !== 'home' && onOpen(tab)}
        onRecord={() => onOpen(goal ? 'record' : 'set-goal')}
      />
    </>
  )
}

export default HomePage
