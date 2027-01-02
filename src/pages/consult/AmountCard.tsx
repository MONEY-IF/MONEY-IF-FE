import AmountInput from './AmountInput'
import Chevron from './Chevron'
import { formatWon } from './formatWon'

type AmountCardProps = {
  amount: number | null
  balance: number
  editing: boolean
  onChange: (amount: number | null) => void
  onEdit: (editing: boolean) => void
}

/** 고칠 수 있는 금액과 통장 잔액에서 뺄지 묻는 말. 답하는 버튼은 시트 아래에 둔다 */
export default function AmountCard({
  amount,
  balance,
  editing,
  onChange,
  onEdit,
}: AmountCardProps) {
  const won = amount ?? 0
  const tooMuch = won > balance

  return (
    <>
      <div className="consult-frame">
        <div>
          {editing ? (
            <AmountInput
              label="살 금액"
              placeholder="0"
              autoFocus
              value={amount}
              onChange={onChange}
            />
          ) : (
            <strong>{won.toLocaleString('ko-KR')}원</strong>
          )}
          <button
            type="button"
            disabled={editing && !amount}
            onClick={() => onEdit(!editing)}
          >
            {editing ? '다 고쳤어' : '고치기'} <Chevron />
          </button>
        </div>
      </div>
      <div className="consult-ask" aria-live="polite">
        <strong>
          {tooMuch
            ? '통장 잔액보다 큰 금액이야'
            : `통장 잔액에서 ${formatWon(won)} 뺄까?`}
        </strong>
        {tooMuch
          ? `통장에는 ${formatWon(balance)}이 있어`
          : `${formatWon(balance)}에서 ${formatWon(balance - won)}이 돼`}
      </div>
    </>
  )
}
