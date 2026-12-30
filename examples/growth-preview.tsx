// 개발용 미리보기 (pnpm dev 후 /examples/growth-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 바깥 화면에서 상태를 고르면 휴대폰 크기의 안쪽 화면(iframe, 주소 뒤 ?scene=번호)에 보인다.
import { StrictMode, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import GrowthPage from '../src/pages/growth/GrowthPage'
import type { MoaGrowth } from '../src/pages/home/homeMock'
import StartGuidePage from '../src/pages/start-guide/StartGuidePage'

type Stage = MoaGrowth['stage']

const log = (message: string) => () => console.log(message)

const growth = (stage: Stage, percent: number, experience: number) => (
  <GrowthPage
    stage={stage}
    percent={percent}
    experience={experience}
    onRecord={log('저축 기록하기')}
    onBack={log('뒤로')}
  />
)

const guide = (recorded: boolean, consulted: boolean, hasGoal = true) => (
  <StartGuidePage
    stage={recorded ? 'kid' : 'baby'}
    recorded={recorded}
    consulted={consulted}
    hasGoal={hasGoal}
    onRecord={log('기록하기')}
    onSetGoal={log('저축 목표 정하기')}
    onConsult={log('물어보기')}
    onBack={log('뒤로')}
  />
)

const SCENES: [string, ReactNode][] = [
  ['성장 · 꼬마', growth('kid', 72, 244)],
  ['성장 · 다 자랐을 때', growth('adult', 100, 640)],
  ['성장 · 처음', growth('baby', 0, 0)],
  ['성장 · 청소년 (소수점)', growth('teen', 50.17, 450.5)],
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
