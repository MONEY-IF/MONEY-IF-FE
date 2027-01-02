// 개발용 모아 미리보기 (pnpm dev 후 /examples/moa-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 주소로 처음 상태를 고를 수 있다 (예: /examples/moa-preview.html?stage=kid&motion=k-wr-cheer&condition=dirty)
import { StrictMode, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Moa, {
  MOA_MOTIONS,
  type MoaCondition,
  type MoaHandle,
  type MoaMotion,
  type MoaStage,
} from '../src/components/moa/Moa'

const STAGES: [MoaStage, string][] = [
  ['baby', '아기'],
  ['kid', '꼬마'],
  ['teen', '청소년'],
  ['adult', '어른'],
]
const CONDITIONS: [MoaCondition, string][] = [
  ['healthy', '건강'],
  ['tired', '지침'],
  ['dirty', '꼬질'],
]

const query = new URLSearchParams(location.search)
const firstStage =
  STAGES.find(([value]) => value === query.get('stage'))?.[0] ?? 'adult'
const firstCondition =
  CONDITIONS.find(([value]) => value === query.get('condition'))?.[0] ??
  'healthy'
const firstMotion = (MOA_MOTIONS[firstStage] as readonly string[]).find(
  (m) => m === query.get('motion'),
) as MoaMotion | undefined

function MoaPreview() {
  const [stage, setStage] = useState<MoaStage>(firstStage)
  const [motion, setMotion] = useState<MoaMotion | undefined>(firstMotion)
  const [condition, setCondition] = useState<MoaCondition>(firstCondition)
  const [log, setLog] = useState('')
  const [shown, setShown] = useState(true)
  const [lively, setLively] = useState(false)
  const moaRef = useRef<MoaHandle>(null)

  const changeStage = (value: MoaStage) => {
    setStage(value)
    setMotion(undefined)
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {STAGES.map(([value, label]) => (
          <button
            key={value}
            aria-pressed={stage === value}
            onClick={() => changeStage(value)}
          >
            {label}
          </button>
        ))}
        <button onClick={() => setShown((v) => !v)}>
          {shown ? '숨기기' : '보이기'}
        </button>
        <button aria-pressed={lively} onClick={() => setLively((v) => !v)}>
          혼자 움직이기
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {CONDITIONS.map(([value, label]) => (
          <button
            key={value}
            aria-pressed={condition === value}
            onClick={() => setCondition(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {MOA_MOTIONS[stage].map((m) => (
          <button
            key={m}
            aria-pressed={motion === m}
            onClick={() => setMotion(m)}
          >
            {m}
          </button>
        ))}
        <button onClick={() => setMotion(undefined)}>비우기</button>
      </div>
      <p style={{ minHeight: '1.5em' }}>
        motion: {motion ?? '(없음)'} {log && ` · ${log}`}
      </p>
      {/* 체크무늬는 배경이 투명한지 보려는 것. 모아를 누르면 그 부위에 맞게 반응한다 */}
      <div
        onClick={(e) => moaRef.current?.touch({ x: e.clientX, y: e.clientY })}
        style={{
          background:
            'conic-gradient(#e9e4de 25%, #fff 0 50%, #e9e4de 0 75%, #fff 0) 0 0 / 24px 24px',
        }}
      >
        {shown && (
          <Moa
            ref={moaRef}
            lively={lively}
            stage={stage}
            condition={condition}
            motion={motion}
            onMotionEnd={(m) => {
              setLog(`${m} 끝`)
              setMotion(undefined)
            }}
          />
        )}
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MoaPreview />
  </StrictMode>,
)
