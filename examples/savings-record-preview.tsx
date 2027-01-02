import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import HomeWithSavings from '../src/pages/home/HomeWithSavings'
import Toaster from '../src/components/toast/Toaster'
import { mockHome } from '../src/pages/home/homeMock'
import '../src/index.css'
import './savings-record-preview.css'

/** 연결 흐름 검증을 위한 테스트 데이터. 실제 저장 API를 호출하지 않는다. */
function Preview() {
  const [saved, setSaved] = useState(180000)
  const [last, setLast] = useState(0)
  const [paid, setPaid] = useState([25, 50])
  const [failSave, setFailSave] = useState(false)
  const [failUndo, setFailUndo] = useState(false)
  const [guideReady, setGuideReady] = useState(false)
  const [guidePaid, setGuidePaid] = useState(false)
  const [records, setRecords] = useState<{ amount: string; date: string }[]>([])
  const goal = 300000
  const reached = (total: number) =>
    [25, 50, 75, 100].filter(
      (step) => total >= (goal * step) / 100 && !paid.includes(step),
    )
  return (
    <>
      <div className="savings-preview-controls">
        <label>
          <input
            type="checkbox"
            checked={guideReady}
            onChange={(event) => setGuideReady(event.target.checked)}
          />{' '}
          시작 가이드 완료 보상 테스트
        </label>
        <label>
          <input
            type="checkbox"
            checked={failSave}
            onChange={(event) => setFailSave(event.target.checked)}
          />{' '}
          저장 실패
        </label>
        <label>
          <input
            type="checkbox"
            checked={failUndo}
            onChange={(event) => setFailUndo(event.target.checked)}
          />{' '}
          취소 실패
        </label>
      </div>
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
        previewReward={async ({ amount }) => {
          const after = saved + Number(amount)
          const newlyReached = reached(after)
          const remaining = [25, 50, 75, 100].find(
            (step) => !paid.includes(step) && !newlyReached.includes(step),
          )
          return {
            expectedRewardAcorn: newlyReached.length * 20,
            amountToNextReward: remaining
              ? Math.max(0, Math.ceil((goal * remaining) / 100) - after)
              : null,
            achievementRateAfter: Math.min(100, (after / goal) * 100),
          }
        }}
        checkDuplicate={async (input) =>
          records.some(
            (record) =>
              record.amount === input.amount && record.date === input.date,
          )
        }
        saveRecord={async ({ amount, date }) => {
          if (failSave) throw new Error('preview save failure')
          const value = Number(amount)
          const newlyReached = reached(saved + value)
          setPaid([...paid, ...newlyReached])
          setLast(value)
          setRecords([...records, { amount, date }])
          setSaved(saved + value)
          const guideRewardAcorn = guideReady && !guidePaid ? 20 : 0
          if (guideRewardAcorn) setGuidePaid(true)
          return {
            id: 'preview',
            guideRewardAcorn,
            result: {
              savedAmount: saved + value,
              goalAmount: goal,
              rewardedAcorns: newlyReached.length * 20,
            },
          }
        }}
        undoRecord={async () => {
          if (failUndo) throw new Error('preview undo failure')
          setSaved(saved - last)
          setRecords(records.slice(0, -1))
        }}
      />
      <Toaster />
    </>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
