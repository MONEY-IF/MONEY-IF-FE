import { useRef } from 'react'
import calendar from '../../assets/consult/calendar.svg'
import coin from '../../assets/consult/coin.svg'
import Button from '../../components/common/Button'
import AmountInput from './AmountInput'
import Bubble from './Bubble'
import { TODAY, type Ask } from './consultMock'

type ConfirmStepProps = {
  question: string
  ask: Ask
  onChange: (ask: Ask) => void
  onConfirm: () => void
}

/** '2026-11-12' → '오늘 (11/12)', 다른 날이면 '11/19' */
function dateLabel(date: string) {
  const [, month, day] = date.split('-').map(Number)
  return date === TODAY ? `오늘 (${month}/${day})` : `${month}/${day}`
}

/** 3-2 내용 확인. 할부는 3순위라 결제 방법 줄을 두지 않는다 */
export default function ConfirmStep({
  question,
  ask,
  onChange,
  onConfirm,
}: ConfirmStepProps) {
  const itemRef = useRef<HTMLInputElement>(null)
  const noAmount = !ask.amount

  return (
    <>
      <Bubble mine>{question}</Bubble>
      <Bubble>
        {ask.amount === null
          ? '얼마인지만 더 알려 줘'
          : '이렇게 이해했어. 맞아?'}
      </Bubble>

      <div className="consult-card consult-confirm">
        <label className="consult-confirm__wide">
          무엇을
          <span className="consult-field">
            <input
              ref={itemRef}
              type="text"
              maxLength={40}
              value={ask.item}
              onChange={(e) => onChange({ ...ask, item: e.target.value })}
            />
          </span>
        </label>
        <label>
          얼마
          <span
            className={
              noAmount ? 'consult-field consult-field--empty' : 'consult-field'
            }
          >
            <img src={coin} alt="" />
            <AmountInput
              label="얼마"
              placeholder="얼마야?"
              value={ask.amount}
              onChange={(amount) => onChange({ ...ask, amount })}
            />
          </span>
        </label>
        <label>
          언제
          <span className="consult-field consult-date">
            <img src={calendar} alt="" />
            <span aria-hidden="true">{dateLabel(ask.date)}</span>
            {/* 글자는 시안처럼 보여주고, 누르면 기기의 날짜 고르기가 열린다 */}
            <input
              type="date"
              aria-label="언제"
              min={TODAY}
              value={ask.date}
              onClick={(e) => e.currentTarget.showPicker?.()}
              onChange={(e) =>
                e.target.value && onChange({ ...ask, date: e.target.value })
              }
            />
          </span>
        </label>
      </div>

      <div className="consult-actions consult-bottom">
        <Button variant="secondary" onClick={() => itemRef.current?.select()}>
          고칠래
        </Button>
        <Button disabled={noAmount || !ask.item.trim()} onClick={onConfirm}>
          맞아, 계산해 줘
        </Button>
      </div>
    </>
  )
}
