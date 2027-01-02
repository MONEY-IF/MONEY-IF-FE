import AmountInput from './AmountInput'
import Chevron from './Chevron'
import { monthDay } from './dates'
import { formatWon } from './formatWon'

type PlanCardProps = {
  item: string
  amount: number | null
  date: string
  /** 금액을 고치는 중인지 */
  editing: boolean
  onChange: (amount: number | null) => void
  onEdit: () => void
  onPickDate: () => void
}

/** 예정지출 한 개의 금액과 살 날. 누르면 고친다 */
export default function PlanCard({
  item,
  amount,
  date,
  editing,
  onChange,
  onEdit,
  onPickDate,
}: PlanCardProps) {
  return (
    <div className="consult-card consult-plan">
      <div>
        <span>{item}</span>
        {editing ? (
          <AmountInput
            label="살 금액"
            placeholder="0"
            autoFocus
            value={amount}
            onChange={onChange}
          />
        ) : (
          <button
            type="button"
            aria-label={`금액 ${formatWon(amount ?? 0)} 고치기`}
            onClick={onEdit}
          >
            {formatWon(amount ?? 0)} <Chevron />
          </button>
        )}
      </div>
      <div className="consult-dash">
        <span>살 날</span>
        <button
          type="button"
          aria-label={`살 날 ${monthDay(date)} 고치기`}
          disabled={!amount}
          onClick={onPickDate}
        >
          {monthDay(date)} <Chevron />
        </button>
      </div>
    </div>
  )
}
