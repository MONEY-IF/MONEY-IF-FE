// 개발용 홈 전체 미리보기 (pnpm dev 후 /examples/home-page-preview.html). 실제 앱 화면에는 들어가지 않는다.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import HomePage from '../src/pages/home/HomePage'
import { mockHome, type MoaGrowth } from '../src/pages/home/homeMock'

const CONDITIONS: [MoaGrowth['condition'], string][] = [
  ['healthy', '건강'],
  ['tired', '지침'],
  ['dirty', '꼬질'],
]

function Preview() {
  const [condition, setCondition] = useState<MoaGrowth['condition']>('healthy')
  const [canConsult, setCanConsult] = useState(true)
  const [hasMission, setHasMission] = useState(false)

  return (
    <>
      <HomePage
        data={{
          ...mockHome,
          growth: { ...mockHome.growth, condition },
          news: { ...mockHome.news, hasMission },
          canConsult,
        }}
        onOpen={(to) => console.log('이동:', to)}
      />
      <div className="preview-panel">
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
