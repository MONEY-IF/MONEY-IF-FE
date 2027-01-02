// 개발용 홈 미리보기 (pnpm dev 후 /examples/home-preview.html). 실제 앱 화면에는 들어가지 않는다.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import SpeechBubble from '../src/components/speech-bubble/SpeechBubble'
import GoalCard from '../src/pages/home/GoalCard'
import HomeCounters from '../src/components/counters/HomeCounters'
import HomeShortcuts from '../src/pages/home/HomeShortcuts'
import LevelSign from '../src/pages/home/LevelSign'
import {
  CONSULT_HINT,
  MOA_LINES,
  NO_GOAL_LINE,
  SAVING_DAY_LINE,
} from '../src/pages/home/moaLines'
import { useHomeBubble } from '../src/pages/home/useHomeBubble'
import {
  mockCounters,
  mockHomeNews,
  mockMoaGrowth,
  mockSavingGoal,
  type HomeNews,
  type MoaGrowth,
  type SavingDay,
  type SavingGoal,
} from '../src/pages/home/homeMock'

const goal = (saved: number, total: number, percent: number): SavingGoal => ({
  goal: total,
  saved,
  remaining: Math.max(total - saved, 0),
  percent,
})

const CASES: [string, SavingGoal][] = [
  ['기본', mockSavingGoal],
  ['0%', goal(0, 300_000, 0)],
  ['소수로 올 때', goal(100_000, 300_000, 33.33)],
  ['만 원보다 적게 남음', goal(299_900, 300_000, 99.97)],
  ['끝자리가 있을 때', goal(187_000, 300_000, 62.33)],
  ['만 원보다 적게 모음', goal(9_600, 300_000, 3.2)],
  ['100%', goal(300_000, 300_000, 100)],
  ['100% 넘음', goal(360_000, 300_000, 100)],
  ['백만', goal(2_800_000, 5_000_000, 56)],
  ['천만', goal(12_500_000, 30_000_000, 42)],
  ['가장 긴 금액', goal(88_888_888, 99_999_999, 88.88)],
  ['억', goal(125_000_000, 300_000_000, 42)],
  ['아주 큼', goal(123_450_000, 234_560_000, 53)],
  ['10억 바로 아래', goal(999_990_000, 999_990_000, 100)],
]

const COUNTERS: [string, typeof mockCounters][] = [
  ['기본', mockCounters],
  ['처음', { acorns: 0, experience: 0 }],
  ['네 자리', { acorns: 1_250, experience: 1_200 }],
  ['여섯 자리', { acorns: 123_456, experience: 12_345 }],
]

const GROWTHS: MoaGrowth[] = [
  mockMoaGrowth,
  { stage: 'baby', percent: 0, condition: 'healthy' },
  { stage: 'kid', percent: 1, condition: 'tired' },
  { stage: 'teen', percent: 14, condition: 'dirty' },
  { stage: 'adult', percent: 100, condition: 'tired' },
]

const quiet = { hasNewNotification: false, hasNewLetter: false }
const day = (status: SavingDay['status'], daysLeft: number): HomeNews => ({
  ...mockHomeNews,
  ...quiet,
  savingDay: { status, daysLeft },
})
const NEWS: [string, HomeNews][] = [
  ['기본', mockHomeNews],
  ['미션', { ...mockHomeNews, hasMission: true }],
  ['목표 없음', { ...mockHomeNews, ...quiet, savingDay: null }],
  ['당일', day('TODAY', 0)],
  ['다 채움', day('COMPLETED', 3)],
  ['쉬는 기간', day('HIDDEN', 3)],
  ['30일', day('COUNTDOWN', 30)],
]

const LINES = [
  ...Object.values(MOA_LINES),
  NO_GOAL_LINE,
  SAVING_DAY_LINE,
  '보고 싶었어!',
]

function BubbleTurns({ canConsult }: { canConsult: boolean }) {
  const { showMoa, showHint, holdProps } = useHomeBubble(canConsult)
  return (
    <div className="bubble-turns" style={{ width: 160 }}>
      <SpeechBubble text={MOA_LINES.healthy} visible={showMoa} />
      <div {...holdProps} style={{ width: 'max-content', marginTop: 16 }}>
        <SpeechBubble
          text={CONSULT_HINT}
          visible={showHint}
          onClick={() => console.log('소비 상담으로')}
        />
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
        gap: 24,
        padding: 16,
        background: '#fbf2d2',
      }}
    >
      {COUNTERS.map(([label, value]) => (
        <section key={label}>
          <p style={{ margin: '0 0 8px' }}>도토리·하트 {label}</p>
          <HomeCounters
            {...value}
            onOpenStorage={() => console.log('도토리 저장고로')}
            onOpenAcornGuide={() => console.log('도토리 모으는 방법으로')}
          />
        </section>
      ))}
      {GROWTHS.map((value) => (
        <LevelSign
          key={value.stage + value.percent}
          {...value}
          onClick={() => console.log('성장 단계로')}
        />
      ))}
      {NEWS.map(([label, value]) => (
        <section key={label}>
          <p style={{ margin: '0 0 8px' }}>{label}</p>
          <HomeShortcuts
            {...value}
            onOpenNotifications={() => console.log('알림으로')}
            onOpenSavingDay={() => console.log('이번 달 목표로')}
            onOpenLetters={() => console.log('편지로')}
            onOpenMissions={() => console.log('미션으로')}
          />
        </section>
      ))}
      <section>
        <p style={{ margin: '0 0 8px' }}>3초마다 번갈아</p>
        <BubbleTurns canConsult />
      </section>
      <section>
        <p style={{ margin: '0 0 8px' }}>오늘 판정을 다 씀</p>
        <BubbleTurns canConsult={false} />
      </section>
      {LINES.map((line) => (
        <SpeechBubble key={line} text={line} />
      ))}
      <SpeechBubble text={CONSULT_HINT} onClick={() => {}} />
      <SpeechBubble text="이번 주말에 뭐 사고 싶어?" onClick={() => {}} />
      {CASES.map(([label, value]) => (
        <section key={label}>
          <p style={{ margin: '0 0 8px' }}>{label}</p>
          <GoalCard {...value} onClick={() => console.log('목표 화면으로')} />
        </section>
      ))}
    </main>
  </StrictMode>,
)
