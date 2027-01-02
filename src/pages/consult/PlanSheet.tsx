import { useContext, useEffect, useRef, useState } from 'react'
import AmountInput from './AmountInput'
import Chevron from './Chevron'
import type { Plan } from './consultMock'
import { Guide } from './FirstGuide'
import { formatWon } from './formatWon'
import { AllIcons, CommonIcons } from './plan/IconPicker'
import { COMMON_ICONS, KIND_ICONS, type PlanIcon } from './plan/planIcons'
import { SideContext } from './sideContext'
import SideForm from './SideForm'
import { SideOnly } from './SidePart'
import { transition } from './transition'
import WriteSheet from './WriteSheet'

const INCOMES = ['알바비', '월급', '용돈']

type PlanSheetProps = {
  /** 고칠 수입 */
  income?: Plan
  /** 지금까지 적은 일정. 이미 적은 수입 이름은 먼저 골라 두지 않는다 */
  plans: Plan[]
  onSave: (plan: Plan) => void
  onClose: () => void
}

/** 매달 들어오는 돈을 적는 시트. 나갈 돈은 PlanEditor에서 적는다 */
export default function PlanSheet({
  income,
  plans,
  onSave,
  onClose,
}: PlanSheetProps) {
  const [amount, setAmount] = useState(income?.amount ?? null)
  const [day, setDay] = useState(income?.day ?? 10)
  const [source, setSource] = useState(
    income?.name ??
      INCOMES.find((name) => !plans.some((p) => p.name === name)) ??
      '',
  )
  /** 직접 적기를 골랐는지 */
  const [custom, setCustom] = useState(!INCOMES.includes(source))
  const side = useContext(SideContext)
  const [icon, setIcon] = useState<PlanIcon>(KIND_ICONS.income)
  /** 아이콘 전체보기를 열었는지. 아이콘은 PC에서만 고른다 */
  const [pickingIcon, setPickingIcon] = useState(false)
  /** 매달 며칠인지 고르는 중인 날. null이면 닫은 상태 */
  const [pickingDay, setPickingDay] = useState<number | null>(null)
  const pickerRef = useRef<HTMLButtonElement>(null)
  // 고르는 화면에서 돌아오면, 누르고 들어갔던 칸으로 포커스를 돌려준다
  const closePicker = (change?: () => void) =>
    transition('sheet', () => {
      change?.()
      setPickingDay(null)
      queueMicrotask(() => pickerRef.current?.focus())
    })
  // 칸 수가 달라져서, 시트 높이가 부드럽게 이어지게 바꾼다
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
    onSave({
      kind: 'income',
      name: source.trim(),
      when: `매달 ${day}일`,
      amount: amount!,
      day,
      // 따로 고른 아이콘만 남긴다
      ...(icon !== KIND_ICONS.income && { icon }),
    })
  }

  if (pickingDay)
    return (
      <WriteSheet
        tag="날짜 고르기"
        title="며칠에 들어와?"
        onBack={() => closePicker()}
        hideClose
        onClose={onClose}
        label={`매달 ${pickingDay}일로 정하기`}
        onSubmit={() => closePicker(() => setDay(pickingDay))}
        stay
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
      </WriteSheet>
    )

  if (side && pickingIcon)
    return (
      <SideForm tag="아이콘 고르기" onClose={() => setPickingIcon(false)}>
        <AllIcons
          value={icon}
          onBack={() => setPickingIcon(false)}
          onPick={(next) => {
            setIcon(next)
            setPickingIcon(false)
          }}
        />
      </SideForm>
    )

  return (
    <WriteSheet
      tag="들어오는 돈"
      onClose={onClose}
      label={
        amount === null ? '적기' : `매달 ${day}일에 ${formatWon(amount)} 적기`
      }
      disabled={amount === null || !source.trim()}
      onSubmit={save}
    >
      <div className="consult-money">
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
      </div>
      <SideOnly>
        <div className="plan-editor">
          <CommonIcons
            icons={COMMON_ICONS.in}
            value={icon}
            onChange={setIcon}
            onOpenAll={() => setPickingIcon(true)}
          />
        </div>
        {/* 이름 칸까지 나오면 자리가 모자란다 */}
        {!custom && <Guide now={1} />}
      </SideOnly>
    </WriteSheet>
  )
}
