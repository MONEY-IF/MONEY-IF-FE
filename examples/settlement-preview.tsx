import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import PendingSettlementDialog from '../src/pages/settlement/PendingSettlementDialog'
import '../src/index.css'

function Preview() {
  const [open, setOpen] = useState(true)
  const [choice, setChoice] = useState('')
  return (
    <main style={{ padding: 24 }}>
      <h1>정산 전 확인 미리보기</h1>
      <p>예시 데이터입니다. 실제 기록이나 정산은 변경되지 않습니다.</p>
      <p aria-live="polite">{choice}</p>
      <button type="button" onClick={() => setOpen(true)}>
        다시 열기
      </button>
      <PendingSettlementDialog
        open={open}
        pending={{
          periodLabel: '11월',
          endDateLabel: '15일',
          savedAmount: 330000,
        }}
        onAddRecord={() => {
          setChoice('빠진 기록 추가 선택')
          setOpen(false)
        }}
        onSettle={() => {
          setChoice('추가 기록 없이 정산 선택')
          setOpen(false)
        }}
      />
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
