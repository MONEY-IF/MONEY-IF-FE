import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import HomeWithSavings from '../src/pages/home/HomeWithSavings'
import { mockHome } from '../src/pages/home/homeMock'
import '../src/index.css'

/** 연결 흐름 검증을 위한 테스트 데이터. 실제 저장 API를 호출하지 않는다. */
function Preview() {
  const [saved, setSaved] = useState(180000)
  const [last, setLast] = useState(0)
  const goal = 300000
  return (
    <HomeWithSavings
      data={{
        ...mockHome,
        goal: {
          ...mockHome.goal!,
          saved,
          goal,
          remaining: Math.max(0, goal - saved),
          percent: Math.floor((saved / goal) * 100),
        },
      }}
      today="2026-12-28"
      periodStartDate="2026-12-26"
      periodEndDate="2027-01-25"
      onOpen={() => {}}
      saveRecord={async ({ amount }) => {
        const value = Number(amount)
        setLast(value)
        setSaved(saved + value)
        return {
          id: 'preview',
          result: {
            savedAmount: saved + value,
            goalAmount: goal,
            rewardedAcorns: 20,
          },
        }
      }}
      undoRecord={async () => {
        setSaved(saved - last)
      }}
    />
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
