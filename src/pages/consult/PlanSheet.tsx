import { useState } from 'react'
import calendar from '../../assets/consult/calendar.svg'
import Button from '../../components/common/Button'
import AmountInput from './AmountInput'
import { TODAY, type Plan } from './consultMock'
import { addDays, monthDay } from './dates'
import Sheet from './Sheet'

type PlanSheetProps = {
  onAdd: (plan: Plan) => void
  onClose: () => void
}

/** 예정지출 추가. 수입 추가는 시안이 나오면 붙인다 */
export default function PlanSheet({ onAdd, onClose }: PlanSheetProps) {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState<number | null>(null)
  const [date, setDate] = useState('')

  return (
    <Sheet
      tag="예정지출 추가"
      onClose={onClose}
      footer={(close) => (
        <>
          <Button
            fullWidth
            disabled={!name.trim() || !amount || !date}
            onClick={() => {
              const [, month, day] = date.split('-').map(Number)
              onAdd({
                kind: 'trip',
                name: name.trim(),
                when: `${month}/${day}`,
                amount: -amount!,
                date,
              })
              close()
            }}
          >
            적어 둘래
          </Button>
          <p className="consult-form__note">날짜가 되면 계산에 넣어 줄게</p>
        </>
      )}
    >
      <div className="consult-form">
        <label>
          이름
          <span>
            <input
              type="text"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </span>
        </label>
        <label>
          금액
          <span>
            <AmountInput label="금액" value={amount} onChange={setAmount} />
          </span>
        </label>
        <label>
          날짜
          <span className="consult-date">
            <b aria-hidden="true">{date && monthDay(date)}</b>
            <img src={calendar} alt="" />
            {/* 글자는 시안처럼 보여주고, 누르면 기기의 날짜 고르기가 열린다 */}
            <input
              type="date"
              aria-label="날짜"
              min={addDays(TODAY, 1)}
              value={date}
              onClick={(e) => e.currentTarget.showPicker?.()}
              onChange={(e) => setDate(e.target.value)}
            />
          </span>
        </label>
      </div>
    </Sheet>
  )
}
