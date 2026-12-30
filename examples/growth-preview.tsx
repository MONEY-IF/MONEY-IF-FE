// 개발용 미리보기 (pnpm dev 후 /examples/growth-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 바깥 화면에서 상태를 고르면 휴대폰 크기의 안쪽 화면(iframe, 주소 뒤 ?scene=번호)에 보인다.
import { StrictMode, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import GrowthDetail from '../src/pages/growth/GrowthDetail'
import type { MoaGrowth } from '../src/pages/home/homeMock'
import StartGuideSteps from '../src/pages/start-guide/StartGuideSteps'

type Stage = MoaGrowth['stage']

// 모아 그림은 저장소에 없다. 파일이 없으면 그림 없이 보인다
const moaImages = import.meta.glob<string>(
  '../src/assets/moa-still/growth-*.png',
  { eager: true, import: 'default' },
)

const LEVELS: Record<Stage, { sign: string; width: number }> = {
  baby: { sign: 'Lv.1 아기 모아', width: 92 },
  kid: { sign: 'Lv.2 꼬마 모아', width: 109 },
  teen: { sign: 'Lv.3 청소년 모아', width: 117 },
  adult: { sign: 'Lv.4 어른 모아', width: 125 },
}

const log = (message: string) => () => console.log(message)

function Frame({
  stage,
  guide = false,
  children,
}: {
  stage: Stage
  guide?: boolean
  children: ReactNode
}) {
  const moa = moaImages[`../src/assets/moa-still/growth-${stage}.png`]
  return (
    <div className={guide ? 'frame frame--green' : 'frame frame--growth'}>
      <header>
        <svg width="10" height="18" viewBox="0 0 10 18" fill="none">
          <path
            d="M8.5 1.5L1.5 9L8.5 16.5"
            stroke="#4a3024"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h1>{guide ? '미션' : '모아 성장'}</h1>
        <p>
          {guide
            ? '모아와 친해지는 첫걸음이야'
            : '저축을 기록하고 경험치를 모으면\n모아가 무럭무럭 자라'}
        </p>
        {moa && <img src={moa} width={LEVELS[stage].width} alt="" />}
        <strong>{guide ? '시작 가이드' : LEVELS[stage].sign}</strong>
      </header>
      <main>{children}</main>
    </div>
  )
}

const growth = (stage: Stage, percent: number, experience: number) => (
  <Frame stage={stage}>
    <GrowthDetail
      stage={stage}
      percent={percent}
      experience={experience}
      onRecord={log('저축 기록하기')}
    />
  </Frame>
)

const guide = (recorded: boolean, consulted: boolean, hasGoal = true) => (
  <Frame stage={recorded ? 'kid' : 'baby'} guide>
    <StartGuideSteps
      recorded={recorded}
      consulted={consulted}
      hasGoal={hasGoal}
      onRecord={log('기록하기')}
      onSetGoal={log('저축 목표 정하기')}
      onConsult={log('물어보기')}
    />
  </Frame>
)

const SCENES: [string, ReactNode][] = [
  ['성장 · 꼬마', growth('kid', 72, 244)],
  ['성장 · 다 자랐을 때', growth('adult', 100, 640)],
  ['성장 · 처음', growth('baby', 0, 0)],
  ['성장 · 청소년', growth('teen', 50, 450)],
  ['가이드 · 0/2', guide(false, false)],
  ['가이드 · 물어보기 끝', guide(false, true)],
  ['가이드 · 저축 끝', guide(true, false)],
  ['가이드 · 목표 없음', guide(false, false, false)],
]

function Controls() {
  const [scene, setScene] = useState(0)
  return (
    <div className="preview">
      <nav>
        <h1>보고 싶은 상태를 골라요</h1>
        {SCENES.map(([name], i) => (
          <button
            key={name}
            aria-pressed={scene === i}
            onClick={() => setScene(i)}
          >
            {name}
          </button>
        ))}
      </nav>
      <iframe title="휴대폰 화면" src={`?scene=${scene}`} />
    </div>
  )
}

const scene = new URLSearchParams(location.search).get('scene')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {scene === null ? <Controls /> : SCENES[Number(scene)][1]}
  </StrictMode>,
)
