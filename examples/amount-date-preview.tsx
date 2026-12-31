import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import AmountDateInput from '../src/components/input/AmountDateInput'
import '../src/index.css'

function Preview() {
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('2027-01-25')
  return (
    <main
      style={{
        maxWidth: 390,
        margin: '40px auto',
        padding: 24,
        background: '#fbf4ec',
      }}
    >
      <h1>금액·날짜 입력</h1>
      <AmountDateInput
        amount={amount}
        onAmountChange={setAmount}
        date={date}
        onDateChange={setDate}
        today="2027-01-25"
        minDate="2026-12-26"
        maxDate="2027-01-25"
      />
      <p>
        금액: {amount || '(없음)'} / 날짜: {date || '(없음)'}
      </p>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Preview />)
