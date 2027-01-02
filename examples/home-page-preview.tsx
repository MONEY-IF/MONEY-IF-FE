// 개발용 홈 전체 미리보기 (pnpm dev 후 /examples/home-page-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 바깥 화면에서 상태를 고르면 휴대폰 크기의 안쪽 화면(iframe)에 보인다.
import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import { toast } from '../src/components/toast/toast'
import Toaster from '../src/components/toast/Toaster'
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
        savingDay: { status: 'TODAY', daysLeft: 0 },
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
  [
    '끝자리까지 있는 금액',
    {
      ...mockHome,
      goal: {
        goal: 300_000,
        saved: 187_000,
        remaining: 113_000,
        percent: 62.33,
      },
    },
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

/** 휴대폰 안에 보이는 홈. 고른 상태는 주소(?screen=3&stage=baby…)로 받는다 */
function Scene({ params }: { params: URLSearchParams }) {
  // 바깥의 [토스트 띄우기]를 누르면 안쪽 화면에서 띄운다
  useEffect(() => {
    const listen = ({ data, origin }: MessageEvent) => {
      if (origin === location.origin && data === 'toast')
        toast.reward(20, '목표 25% 달성')
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [])

  const screen = Number(params.get('screen'))
  const notice = NOTICES[screen - SCREENS.length]?.[1]
  if (notice)
    return <HomeNotice kind={notice} onRetry={() => console.log('다시 시도')} />

  const data = SCREENS[screen][1]
  const stage = params.get('stage') as MoaGrowth['stage'] | null
  return (
    <>
      <HomePage
        data={{
          ...data,
          growth: {
            ...data.growth,
            stage: stage ?? data.growth.stage,
            condition: params.get('condition') as MoaGrowth['condition'],
          },
          news: { ...data.news, hasMission: params.has('mission') },
          canConsult: !params.has('consulted'),
        }}
        onOpen={(to) => console.log('이동:', to)}
      />
      <Toaster />
    </>
  )
}

const PHONE_HEIGHT = 844

function Controls() {
  const [screen, setScreen] = useState(0)
  // 화면마다 정해진 단계가 있어서, 직접 고르기 전에는 그 값을 쓴다
  const [stage, setStage] = useState<MoaGrowth['stage']>()
  const [condition, setCondition] = useState<MoaGrowth['condition']>('healthy')
  const [canConsult, setCanConsult] = useState(true)
  const [hasMission, setHasMission] = useState(false)
  const [turn, setTurn] = useState(0)
  const phoneRef = useRef<HTMLIFrameElement>(null)
  // 창이 낮으면 휴대폰 화면을 통째로 줄인다
  const [scale] = useState(() =>
    Math.min(1, (window.innerHeight - 32) / PHONE_HEIGHT),
  )

  const params = new URLSearchParams({ screen: `${screen}`, condition })
  if (stage) params.set('stage', stage)
  if (hasMission) params.set('mission', '1')
  if (!canConsult) params.set('consulted', '1')
  const src = `?${params}`

  return (
    <div className="preview">
      <div className="preview__panel">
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
          value={stage ?? (SCREENS[screen]?.[1] ?? mockHome).growth.stage}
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
        <button
          type="button"
          onClick={() => {
            localStorage.clear()
            setTurn(turn + 1)
          }}
        >
          미션 안내 다시 보기
        </button>
        <button
          type="button"
          onClick={() =>
            phoneRef.current?.contentWindow?.postMessage(
              'toast',
              location.origin,
            )
          }
        >
          토스트 띄우기
        </button>
        <a href={src} target="_blank" rel="noreferrer">
          PC 크기로 보기 (새 창)
        </a>
      </div>
      <div
        className="preview__phone"
        style={{ width: 390 * scale, height: PHONE_HEIGHT * scale }}
      >
        <iframe
          key={turn}
          ref={phoneRef}
          title="휴대폰 화면"
          src={src}
          width={390}
          height={PHONE_HEIGHT}
          style={{ scale: `${scale}` }}
        />
      </div>
    </div>
  )
}

const params = new URLSearchParams(location.search)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {params.has('screen') ? <Scene params={params} /> : <Controls />}
  </StrictMode>,
)
