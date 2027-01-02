import { useId, useRef, useState } from 'react'
import Button from '../../components/common/Button'
import Chip from '../../components/chip/Chip'
import Dialog from '../../components/dialog/Dialog'
import { amountDigits, formatAmountInput } from '../../utils/input'
import arrow from './arrow.svg'
import radioOff from './radio-off.svg'
import radioOn from './radio-on.svg'
import radioDot from './radio-dot.svg'
import './SavingsGoalSetup.css'

export type SavingsGoalDraft = {
  monthlyAmount: string
  goalName: string
  goalAmount: string
  schedule:
    | { type: 'income'; incomeDay: number }
    | { type: 'fixed'; day: number; incomeDay: number | null }
    | { type: 'month-end'; incomeDay: number | null }
}

type Props = {
  onComplete: (draft: SavingsGoalDraft) => void
  onSkip: () => void
  /** 팀의 온보딩 방과 모아 화면을 호출 측에서 전달한다. */
  backdrop?: React.ReactNode
}

type DayPickerProps = {
  open: boolean
  title: string
  kind: 'income' | 'saving'
  initialDay: number | null
  onClose: () => void
  onConfirm: (day: number) => void
}

function DayPicker({
  open,
  title,
  kind,
  initialDay,
  onClose,
  onConfirm,
}: DayPickerProps) {
  const [chosen, setChosen] = useState<number | null>(initialDay)
  return (
    <Dialog open={open} title={title} onClose={onClose} closeOnBackdrop>
      <div className="goal-day-picker">
        <div
          className="goal-day-picker__grid"
          role="group"
          aria-label="날짜 선택"
        >
          {Array.from({ length: 31 }, (_, index) => index + 1).map((day) => (
            <button
              type="button"
              key={day}
              aria-pressed={day === chosen}
              onClick={() => setChosen(day)}
            >
              {day}
              <span className="goal-sr">일</span>
            </button>
          ))}
        </div>
        {chosen !== null &&
          chosen >= 29 &&
          (kind === 'saving' ? (
            <p>2월처럼 {chosen}일이 없는 달엔 말일까지 넣어줘!</p>
          ) : (
            <p>2월처럼 {chosen}일이 없는 달도 있어.</p>
          ))}
        <Button
          fullWidth
          className="goal-primary"
          disabled={chosen === null}
          onClick={() => {
            if (chosen !== null) onConfirm(chosen)
          }}
        >
          매달 {chosen === null ? '' : `${chosen}일로 `}정하기
        </Button>
      </div>
    </Dialog>
  )
}

const presets = [100000, 200000, 300000, 500000]
const display = (value: string) => formatAmountInput(value)
const valid = (value: string) =>
  /^\d+$/.test(value) &&
  Number.isSafeInteger(Number(value)) &&
  Number(value) > 0 &&
  Number(value) < 1_000_000_000

export default function SavingsGoalSetup({
  onComplete,
  onSkip,
  backdrop,
}: Props) {
  const [step, setStep] = useState<'goal' | 'schedule'>('goal')
  const [monthlyAmount, setMonthlyAmount] = useState('')
  const [goalName, setGoalName] = useState('')
  const [goalAmount, setGoalAmount] = useState('')
  const [schedule, setSchedule] = useState<'income' | 'fixed' | 'month-end'>(
    'month-end',
  )
  const [incomeDay, setIncomeDay] = useState<number | null>(null)
  const [savingDay, setSavingDay] = useState<number | null>(null)
  const [picker, setPicker] = useState<'income' | 'saving' | null>(null)
  const monthlyId = useId()
  const reasonId = useId()
  const goalId = useId()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const validGoal = valid(monthlyAmount) && (!goalAmount || valid(goalAmount))
  const validSchedule =
    schedule === 'month-end' ||
    (schedule === 'income' ? incomeDay !== null : savingDay !== null)
  const warnedDay =
    schedule === 'fixed'
      ? savingDay
      : schedule === 'income' && incomeDay !== null && incomeDay < 31
        ? incomeDay + 1
        : null

  function finish() {
    if (!validGoal || !validSchedule) return
    const selected: SavingsGoalDraft['schedule'] =
      schedule === 'income' && incomeDay !== null
        ? { type: 'income', incomeDay }
        : schedule === 'fixed' && savingDay !== null
          ? { type: 'fixed', day: savingDay, incomeDay }
          : { type: 'month-end', incomeDay }
    onComplete({
      monthlyAmount,
      goalName: goalName.trim(),
      goalAmount,
      schedule: selected,
    })
  }

  return (
    <div className="goal-setup">
      <div className="goal-setup__backdrop">{backdrop}</div>
      <main className="goal-setup__sheet" aria-labelledby="goal-sheet-title">
        <h1
          ref={titleRef}
          id="goal-sheet-title"
          className="goal-setup__sign"
          tabIndex={-1}
        >
          {step === 'goal' ? '월 저축 목표' : '저축하는 날'}
        </h1>
        {step === 'goal' ? (
          <>
            <div className="goal-setup__amount-frame">
              <div className="goal-setup__amount-paper">
                <label htmlFor={monthlyId} className="goal-sr">
                  월 저축 목표
                </label>
                <div className="goal-setup__amount-input">
                  <span className="goal-setup__measure" aria-hidden="true">
                    {display(monthlyAmount) || '금액 입력하기'}
                  </span>
                  <input
                    id={monthlyId}
                    inputMode="numeric"
                    value={display(monthlyAmount)}
                    onChange={(event) =>
                      setMonthlyAmount(
                        amountDigits(event.currentTarget.value).slice(0, 10),
                      )
                    }
                    placeholder="금액 입력하기"
                  />
                  {monthlyAmount && <span aria-hidden="true">원</span>}
                </div>
                <small>매달</small>
              </div>
            </div>
            <div
              className="goal-setup__presets"
              aria-label="목표 금액 빠른 선택"
            >
              {presets.map((amount) => (
                <Chip
                  key={amount}
                  selected={monthlyAmount === String(amount)}
                  onClick={() => setMonthlyAmount(String(amount))}
                >
                  {amount / 10000}만
                </Chip>
              ))}
            </div>
            <div className="goal-setup__info">
              <strong>
                {valid(monthlyAmount)
                  ? `이번 달 목표도 ${Number(monthlyAmount).toLocaleString('ko-KR')}원`
                  : '첫 달부터 목표 전액으로 시작해'}
              </strong>
              <p>이번 달부터 시작하고, 목표는 언제든 변경할 수 있어</p>
            </div>
            <div className="goal-setup__optional">
              <label className="goal-sr" htmlFor={reasonId}>
                모으는 이유 (선택)
              </label>
              <input
                id={reasonId}
                maxLength={50}
                value={goalName}
                onChange={(event) => setGoalName(event.currentTarget.value)}
                placeholder="모으는 이유 (선택)"
              />
              <label className="goal-sr" htmlFor={goalId}>
                모을 금액 (선택)
              </label>
              <input
                id={goalId}
                inputMode="numeric"
                value={display(goalAmount)}
                onChange={(event) =>
                  setGoalAmount(
                    amountDigits(event.currentTarget.value).slice(0, 10),
                  )
                }
                placeholder="모을 금액"
              />
            </div>
            {((monthlyAmount && !valid(monthlyAmount)) ||
              (goalAmount && !valid(goalAmount))) && (
              <p className="goal-setup__error" role="alert">
                {Number(monthlyAmount) >= 1_000_000_000 ||
                Number(goalAmount) >= 1_000_000_000
                  ? '10억 원보다 적게 입력해 줘'
                  : '1원 이상의 금액을 입력해 줘'}
              </p>
            )}
            <Button
              fullWidth
              className="goal-primary"
              disabled={!validGoal}
              onClick={() => {
                setStep('schedule')
                requestAnimationFrame(() => titleRef.current?.focus())
              }}
            >
              다음
            </Button>
            <button type="button" className="goal-setup__skip" onClick={onSkip}>
              아직 저축 안 해
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="goal-setup__date-row"
              onClick={() => setPicker('income')}
            >
              <span>돈 들어오는 날</span>
              <strong>
                {incomeDay ? `매달 ${incomeDay}일` : '선택하기'}{' '}
                <img src={arrow} alt="" />
              </strong>
            </button>
            <fieldset className="goal-setup__choices">
              <legend className="goal-sr">저축하는 날 선택</legend>
              {(
                [
                  ['income', '돈 받는 날에'],
                  ['fixed', '매달 정해진 날에'],
                  ['month-end', '아직 모르겠어'],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className="goal-setup__choice"
                  data-selected={schedule === value || undefined}
                >
                  <input
                    type="radio"
                    name="saving-schedule"
                    value={value}
                    checked={schedule === value}
                    onChange={() => setSchedule(value)}
                  />
                  <span>{label}</span>
                  <span className="goal-setup__radio" aria-hidden="true">
                    <img src={schedule === value ? radioOn : radioOff} alt="" />
                    {schedule === value && (
                      <img
                        className="goal-setup__radio-dot"
                        src={radioDot}
                        alt=""
                      />
                    )}
                  </span>
                </label>
              ))}
            </fieldset>
            {schedule === 'fixed' && (
              <button
                type="button"
                className="goal-setup__date-row"
                onClick={() => setPicker('saving')}
              >
                <span>저축일</span>
                <strong>
                  {savingDay ? `매달 ${savingDay}일` : '선택하기'}{' '}
                  <img src={arrow} alt="" />
                </strong>
              </button>
            )}
            <p className="goal-setup__schedule-info">
              이날이 저축 마감일이야. 다음 날부터 새 기간이 시작돼
              {schedule === 'income' && (
                <>
                  <br />돈 들어오는 날의 다음 날이 저축일이야
                </>
              )}
              {schedule === 'income' && incomeDay === null && (
                <>
                  <br />돈 들어오는 날을 먼저 선택해 줘
                </>
              )}
              {schedule === 'fixed' && savingDay === null && (
                <>
                  <br />
                  저축일을 선택해 줘
                </>
              )}
            </p>
            {warnedDay !== null && warnedDay >= 29 && (
              <p className="goal-setup__schedule-info">
                2월처럼 {warnedDay}일이 없는 달엔 말일까지 넣어줘!
              </p>
            )}
            <Button
              fullWidth
              className="goal-primary"
              disabled={!validSchedule}
              onClick={finish}
            >
              다음
            </Button>
            <button
              type="button"
              className="goal-setup__skip"
              onClick={() => {
                setStep('goal')
                requestAnimationFrame(() => titleRef.current?.focus())
              }}
            >
              이전
            </button>
          </>
        )}
      </main>
      {picker && (
        <DayPicker
          key={picker}
          open
          title={picker === 'income' ? '돈 들어오는 날' : '저축할 날'}
          kind={picker}
          initialDay={picker === 'income' ? incomeDay : savingDay}
          onClose={() => setPicker(null)}
          onConfirm={(day) => {
            if (picker === 'income') setIncomeDay(day)
            else setSavingDay(day)
            setPicker(null)
          }}
        />
      )}
    </div>
  )
}
