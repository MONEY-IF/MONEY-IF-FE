import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import SettlementResult, {
  type SettlementResultData,
} from '../src/pages/settlement/SettlementResult'
import '../src/index.css'

const examples: Record<string, SettlementResultData> = {
  large: {
    periodLabel: '11월',
    rate: 100,
    savedAmount: 1250000,
    goalAmount: 1200000,
    experience: 83.33,
    achievementAcorns: 0,
    bonusAcorns: 0,
    statusLabel: '지침 → 꼬질',
    statusMessage: '큰 금액과 꼬질 상태 확인용 예시야',
    statusIcon: 'dirty',
  },
  achieved: {
    periodLabel: '11월',
    rate: 100,
    savedAmount: 330000,
    goalAmount: 300000,
    experience: 100,
    achievementAcorns: 30,
    bonusAcorns: 5,
    statusLabel: '건강한 상태 유지',
    statusMessage: '목표를 달성해서 모아가 기운이 넘쳐!',
    statusIcon: 'healthy',
  },
  maintained: {
    periodLabel: '11월',
    rate: 80,
    savedAmount: 240000,
    goalAmount: 300000,
    experience: 80,
    nextLevelRemaining: 76,
    statusLabel: '지금 그대로',
    statusMessage: '목표의 절반 이상을 달성해서 모아의 상태가 유지돼',
    statusIcon: 'healthy',
  },
  tired: {
    periodLabel: '11월',
    rate: 40,
    savedAmount: 120000,
    goalAmount: 300000,
    experience: 40,
    nextLevelRemaining: 16,
    statusLabel: '건강 → 지침',
    statusMessage: '미션을 하나 하면 모아가 바로 기운을 차려',
    statusIcon: 'tired',
  },
  first: {
    periodLabel: '11월',
    rate: 40,
    savedAmount: 120000,
    goalAmount: 300000,
    experience: 40,
    nextLevelRemaining: 16,
    statusLabel: '건강한 상태 유지',
    statusMessage: '첫 정산에서는 모아의 건강한 상태가 유지돼',
    statusIcon: 'healthy',
  },
}

function Preview() {
  const [selected, setSelected] = useState('achieved')
  const [open, setOpen] = useState(true)
  const [choice, setChoice] = useState('')
  return (
    <main style={{ padding: 24 }}>
      <h1>정산 결과 미리보기</h1>
      <p>예시 데이터이며 실제 정산을 실행하지 않습니다.</p>
      <label>
        상태{' '}
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option value="large">큰 금액 · 꼬질 상태</option>
          <option value="achieved">목표 달성</option>
          <option value="maintained">상태 유지</option>
          <option value="tired">상태 악화</option>
          <option value="first">첫 정산</option>
        </select>
      </label>
      <p aria-live="polite">{choice}</p>
      <button onClick={() => setOpen(true)}>결과 보기</button>
      <SettlementResult
        open={open}
        result={examples[selected]}
        nextLabel={selected === 'achieved' ? '다음' : '모아의 집으로'}
        onNext={() => {
          setChoice('다음 선택')
          setOpen(false)
        }}
        onRecovery={
          selected === 'tired'
            ? () => {
                setChoice('회복 미션 선택')
                setOpen(false)
              }
            : undefined
        }
      />
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
