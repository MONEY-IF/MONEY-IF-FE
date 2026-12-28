// 개발용 홈 전체 미리보기 (pnpm dev 후 /examples/home-page-preview.html). 실제 앱 화면에는 들어가지 않는다.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import HomeNotice from '../src/pages/home/HomeNotice'
import HomePage from '../src/pages/home/HomePage'
import {
  mockFirstHome,
  mockHome,
  mockHomeNews,
  mockNoGoalHome,
  type HomeData,
  type MoaGrowth,
} from '../src/pages/home/homeMock'

const SCREENS: [string, HomeData][] = [
  ['기본', mockHome],
  [
    '저축일 당일',
    {
      ...mockHome,
      news: {
        ...mockHomeNews,
        savingDay: { status: 'TODAY', daysLeft: 0, endDate: '2026-11-15' },
      },
    },
  ],
  ['저축 목표 없음', mockNoGoalHome],
  ['첫 방문 0/2', mockFirstHome],
  [
    '첫 방문 1/2 (상담함)',
    { ...mockFirstHome, startGuide: { recorded: false, consulted: true } },
  ],
  [
    '첫 방문 1/2 (저축함)',
    { ...mockFirstHome, startGuide: { recorded: true, consulted: false } },
  ],
  [
    '첫 방문 · 목표 없음',
    { ...mockNoGoalHome, startGuide: mockFirstHome.startGuide },
  ],
]

const NOTICES = [
  ['불러오는 중', 'loading'],
  ['인터넷 끊김', 'offline'],
  ['서버 문제', 'server'],
] as const

const STAGES: [MoaGrowth['stage'], string][] = [
  ['baby', '아기'],
  ['kid', '꼬마'],
  ['teen', '청소년'],
  ['adult', '어른'],
]

const CONDITIONS: [MoaGrowth['condition'], string][] = [
  ['healthy', '건강'],
  ['tired', '지침'],
  ['dirty', '꼬질'],
]

function Preview() {
  const [screen, setScreen] = useState(0)
  // 화면마다 정해진 단계가 있어서, 직접 고르기 전에는 그 값을 쓴다
  const [stage, setStage] = useState<MoaGrowth['stage']>()
  const [condition, setCondition] = useState<MoaGrowth['condition']>('healthy')
  const [canConsult, setCanConsult] = useState(true)
  const [hasMission, setHasMission] = useState(false)

  const notice = NOTICES[screen - SCREENS.length]?.[1]
  const data = SCREENS[screen]?.[1] ?? mockHome
  const growth = {
    ...data.growth,
    stage: stage ?? data.growth.stage,
    condition,
  }

  return (
    <>
      {notice ? (
        <HomeNotice kind={notice} onRetry={() => console.log('다시 시도')} />
      ) : (
        <HomePage
          data={{
            ...data,
            growth,
            news: { ...data.news, hasMission },
            canConsult,
          }}
          onOpen={(to) => console.log('이동:', to)}
        />
      )}
      <div className="preview-panel">
        <select
          name="screen"
          aria-label="화면"
          value={screen}
          onChange={(e) => {
            setScreen(Number(e.target.value))
            setStage(undefined)
          }}
        >
          {[...SCREENS, ...NOTICES].map(([label], i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
        <select
          name="stage"
          aria-label="성장 단계"
          value={growth.stage}
          onChange={(e) => setStage(e.target.value as MoaGrowth['stage'])}
        >
          {STAGES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {CONDITIONS.map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="condition"
              value={value}
              checked={condition === value}
              onChange={() => setCondition(value)}
            />
            {label}
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            name="mission"
            checked={hasMission}
            onChange={() => setHasMission(!hasMission)}
          />
          미션 있음
        </label>
        <label>
          <input
            type="checkbox"
            name="consulted"
            checked={!canConsult}
            onChange={() => setCanConsult(!canConsult)}
          />
          오늘 판정 다 씀
        </label>
      </div>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
)
