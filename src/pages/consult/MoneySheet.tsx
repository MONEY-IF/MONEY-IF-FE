import { useEffect, useRef, useState, type ReactNode } from 'react'
import AmountInput from './AmountInput'
import { Guide } from './FirstGuide'
import { formatWon } from './formatWon'
import { SideOnly } from './SidePart'
import WriteSheet from './WriteSheet'

const ADDS = [1, 5, 10, 50]
const MAX = 999_999_999

type MoneySheetProps = {
  tag: string
  /** 이미 적은 금액. 처음이면 null */
  value: number | null
  onSave: (amount: number) => void
  onClose: () => void
  /** PC 옆 칸에서만 보이는 모아의 말 */
  children?: ReactNode
}

/** 금액 하나를 적는 시트. 통장 잔액, 하루 생활비, 마지노선 */
export default function MoneySheet({
  tag,
  value,
  onSave,
  onClose,
  children,
}: MoneySheetProps) {
  const [amount, setAmount] = useState(value)
  const ref = useRef<HTMLDivElement>(null)

  // 시트가 열리면 바로 금액을 적을 수 있게 한다
  useEffect(() => {
    ref.current?.querySelector('input')?.focus()
  }, [])

  return (
    <WriteSheet
      tag={tag}
      onClose={onClose}
      label={amount === null ? '적기' : `${formatWon(amount)} 적기`}
      disabled={amount === null}
      onSubmit={() => onSave(amount!)}
    >
      <div className="consult-money" ref={ref}>
        <div className="consult-frame">
          <div>
            <AmountInput
              label={tag}
              placeholder="0"
              value={amount}
              onChange={setAmount}
            />
          </div>
        </div>
        <div className="consult-money__chips">
          {ADDS.map((man) => (
            <button
              key={man}
              type="button"
              onClick={() =>
                setAmount(Math.min(MAX, (amount ?? 0) + man * 10_000))
              }
            >
              +{man}만
            </button>
          ))}
        </div>
      </div>
      <SideOnly>
        {children}
        <Guide now={1} />
      </SideOnly>
    </WriteSheet>
  )
}
