// 개발용 홈 미리보기 (pnpm dev 후 /examples/home-preview.html). 실제 앱 화면에는 들어가지 않는다.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import GoalCard from '../src/pages/home/GoalCard'
import { mockSavingGoal, type SavingGoal } from '../src/pages/home/homeMock'

const goal = (saved: number, total: number, percent: number): SavingGoal => ({
  month: 11,
  goal: total,
  saved,
  remaining: Math.max(total - saved, 0),
  percent,
})

const CASES: [string, SavingGoal][] = [
  ['기본', mockSavingGoal],
  ['0%', goal(0, 300_000, 0)],
  ['만 원보다 적게 남음', goal(295_000, 300_000, 98)],
  ['100%', goal(300_000, 300_000, 100)],
  ['100% 넘음', goal(360_000, 300_000, 120)],
  ['백만', goal(2_800_000, 5_000_000, 56)],
  ['천만', goal(12_500_000, 30_000_000, 42)],
  ['억', goal(125_000_000, 300_000_000, 42)],
  ['아주 큼', goal(123_450_000, 234_560_000, 53)],
  ['10억 바로 아래', goal(999_990_000, 999_990_000, 100)],
]

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 24,
        padding: 16,
        background: '#fbf2d2',
      }}
    >
      {CASES.map(([label, value]) => (
        <section key={label}>
          <p style={{ margin: '0 0 8px' }}>{label}</p>
          <GoalCard {...value} onClick={() => console.log('목표 화면으로')} />
        </section>
      ))}
    </main>
  </StrictMode>,
)
