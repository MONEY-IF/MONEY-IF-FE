import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import SavingsGoalSetup, {
  type SavingsGoalDraft,
} from '../src/pages/savings-goal/SavingsGoalSetup'
import '../src/index.css'

function Preview() {
  const [result, setResult] = useState<SavingsGoalDraft | 'skip' | null>(null)
  if (result)
    return (
      <main style={{ padding: 24 }}>
        <h1>미리보기 선택 결과</h1>
        <pre>
          {result === 'skip'
            ? '저축 목표 건너뛰기'
            : JSON.stringify(result, null, 2)}
        </pre>
        <button onClick={() => setResult(null)}>다시 시작</button>
      </main>
    )
  return (
    <SavingsGoalSetup
      onComplete={setResult}
      onSkip={() => setResult('skip')}
      backdrop={
        <p style={{ textAlign: 'center', padding: 24 }}>
          온보딩 방·모아 연결 예정
        </p>
      }
    />
  )
}
createRoot(document.getElementById('root')!).render(<Preview />)
