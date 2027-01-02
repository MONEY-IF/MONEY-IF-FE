import { useEffect, useRef, useState } from 'react'
import calendar from '../../assets/consult/calendar.svg'
import Button from '../../components/common/Button'
import AmountInput from './AmountInput'
import Calendar from './Calendar'
import Chevron from './Chevron'
import { TODAY, type Plan } from './consultMock'
import { addDays, monthDay } from './dates'
import { formatWon } from './formatWon'
import Sheet from './Sheet'
import { transition } from './transition'

const INCOMES = ['알바비', '월급', '용돈']

type PlanSheetProps = {
  /** 무엇을 적을지. 없으면 시트 위에서 고른다 */
  kind?: 'income' | 'trip'
  /** 고칠 수입 */
  income?: Plan
  /** 지금까지 적은 일정. 이미 적은 수입 이름은 먼저 골라 두지 않는다 */
  plans: Plan[]
  onSave: (plan: Plan) => void
  onClose: () => void
}

/** 매달 들어오는 돈이나 날짜가 정해진 나갈 돈(예정지출)을 적는 시트 */
export default function PlanSheet({
  kind: fixedKind,
  income,
  plans,
  onSave,
  onClose,
}: PlanSheetProps) {
  const [kind, setKind] = useState(fixedKind ?? 'income')
  const [amount, setAmount] = useState(income?.amount ?? null)
  // 들어오는 돈
  const [day, setDay] = useState(income?.day ?? 10)
  const [source, setSource] = useState(
    income?.name ??
      INCOMES.find((name) => !plans.some((p) => p.name === name)) ??
      '',
  )
  /** 직접 적기를 골랐는지 */
  const [custom, setCustom] = useState(!INCOMES.includes(source))
  // 나갈 돈
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  /** 달력에서 고르는 중인 날. null이면 달력을 닫은 상태 */
  const [picking, setPicking] = useState<string | null>(null)
  /** 매달 며칠인지 고르는 중인 날. null이면 닫은 상태 */
  const [pickingDay, setPickingDay] = useState<number | null>(null)
  const pickerRef = useRef<HTMLButtonElement>(null)
  // 고르는 화면에서 돌아오면, 누르고 들어갔던 칸으로 포커스를 돌려준다
  const closePicker = (change?: () => void) =>
    transition('sheet', () => {
      change?.()
      setPicking(null)
      setPickingDay(null)
      queueMicrotask(() => pickerRef.current?.focus())
    })
  const isIncome = kind === 'income'
  // 아래 둘은 칸 수가 달라져서, 시트 높이가 부드럽게 이어지게 바꾼다
  const switchTo = (next: typeof kind) => {
    if (next !== kind) transition('sheet', () => setKind(next))
  }
  const pickSource = (option: string | null) => {
    const change = () => {
      setCustom(option === null)
      setSource(option ?? '')
    }
    if (custom === (option === null)) {
      if (option !== null) change()
    } else transition('sheet', change)
  }

  // 들어오는 돈은 시트가 열리면 바로 금액을 적을 수 있게 한다
  const frameRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    frameRef.current?.querySelector('input')?.focus()
  }, [])

  function save() {
    if (isIncome) {
      onSave({
        kind,
        name: source.trim(),
        when: `매달 ${day}일`,
        amount: amount!,
        day,
      })
      return
    }
    const [, month, dayOfMonth] = date.split('-').map(Number)
    onSave({
      kind,
      name: name.trim(),
      when: `${month}/${dayOfMonth}`,
      amount: -amount!,
      date,
    })
  }

  if (picking)
    return (
      <Sheet
        tag="날짜 고르기"
        title="며칠에 쓸 거야?"
        onBack={() => closePicker()}
        hideClose
        onClose={onClose}
        footer={() => (
          <Button fullWidth onClick={() => closePicker(() => setDate(picking))}>
            {monthDay(picking)}로 정하기
          </Button>
        )}
      >
        <div className="consult-decision" data-view="planDate">
          <Calendar
            value={picking}
            min={addDays(TODAY, 1)}
            onChange={setPicking}
          />
        </div>
      </Sheet>
    )

  if (pickingDay)
    return (
      <Sheet
        tag="날짜 고르기"
        title="며칠에 들어와?"
        onBack={() => closePicker()}
        hideClose
        onClose={onClose}
        footer={() => (
          <Button
            fullWidth
            onClick={() => closePicker(() => setDay(pickingDay))}
          >
            매달 {pickingDay}일로 정하기
          </Button>
        )}
      >
        <div className="consult-decision" data-view="payDate">
          <div className="consult-calendar consult-calendar__days">
            {Array.from({ length: 31 }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${i + 1}일`}
                aria-pressed={pickingDay === i + 1}
                onClick={() => setPickingDay(i + 1)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p className="consult-calendar__note">
            그날이 없는 달에는 마지막 날로 계산할게
          </p>
        </div>
      </Sheet>
    )

  return (
    <Sheet
      tag={isIncome ? '들어오는 돈' : '예정지출 추가'}
      onClose={onClose}
      footer={(close) => (
        <>
          <Button
            fullWidth
            disabled={
              isIncome
                ? amount === null || !source.trim()
                : !name.trim() || !amount || !date
            }
            onClick={() => {
              save()
              close()
            }}
          >
            {!isIncome
              ? '적어 둘래'
              : amount === null
                ? '적기'
                : `매달 ${day}일에 ${formatWon(amount)} 적기`}
          </Button>
          {!isIncome && (
            <p className="consult-form__note">날짜가 되면 계산에 넣어 줄게</p>
          )}
        </>
      )}
    >
      <div className="consult-money">
        {!fixedKind && (
          <div className="consult-money__chips consult-money__kinds">
            <button
              type="button"
              aria-pressed={isIncome}
              onClick={() => switchTo('income')}
            >
              들어오는 돈
            </button>
            <button
              type="button"
              aria-pressed={!isIncome}
              onClick={() => switchTo('trip')}
            >
              나갈 돈
            </button>
          </div>
        )}
        {isIncome ? (
          <>
            <div className="consult-frame" ref={frameRef}>
              <div>
                <AmountInput
                  label="들어오는 돈"
                  placeholder="0"
                  value={amount}
                  onChange={setAmount}
                />
                <button
                  ref={pickerRef}
                  type="button"
                  className="consult-money__day"
                  aria-label={`들어오는 날, 매달 ${day}일`}
                  onClick={() => transition('sheet', () => setPickingDay(day))}
                >
                  {day}일 <Chevron />
                </button>
              </div>
            </div>
            <div className="consult-money__chips">
              {INCOMES.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={!custom && source === option}
                  onClick={() => pickSource(option)}
                >
                  {option}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={custom}
                onClick={() => pickSource(null)}
              >
                직접 적기
              </button>
            </div>
            {custom && (
              <div className="consult-form">
                <label>
                  이름
                  <span>
                    <input
                      type="text"
                      maxLength={40}
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
                    />
                  </span>
                </label>
              </div>
            )}
          </>
        ) : (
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
                <button
                  ref={pickerRef}
                  type="button"
                  aria-label={date ? `날짜, ${monthDay(date)}` : '날짜 고르기'}
                  onClick={() =>
                    transition('sheet', () =>
                      setPicking(date || addDays(TODAY, 1)),
                    )
                  }
                />
              </span>
            </label>
          </div>
        )}
      </div>
    </Sheet>
  )
}
