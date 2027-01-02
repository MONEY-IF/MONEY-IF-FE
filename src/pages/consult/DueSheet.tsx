import { useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import Button from '../../components/common/Button'
import { toast } from '../../components/toast/toast'
import AmountCard from './AmountCard'
import Calendar from './Calendar'
import Chevron from './Chevron'
import type { Plan } from './consultMock'
import { addDays, monthDay } from './dates'
import { formatWon } from './formatWon'
import { LAST_DATE } from './judgeMock'
import PlanCard from './PlanCard'
import Sheet from './Sheet'
import { settlePlan, type PlanAnswer } from './todayMock'
import { transition } from './transition'

type View = 'choose' | 'amount' | 'plan' | 'planDate'

type DueSheetProps = {
  /** 오늘 사기로 했던 예정지출 */
  plan: Plan & { date: string }
  balance: number
  onClose: () => void
  /** 저장하고 시트가 내려간 다음. message는 홈에서 보여줄 안내 */
  onDone: (message: string) => void
}

/** 3-17 구매 예정일이 됐을 때. 샀는지 묻고 잔액이나 예정지출을 고친다 */
export default function DueSheet({
  plan,
  balance,
  onClose,
  onDone,
}: DueSheetProps) {
  const [view, setView] = useState<View>('choose')
  const [amount, setAmount] = useState<number | null>(-plan.amount)
  const [date, setDate] = useState(addDays(plan.date, 7))
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [gone, setGone] = useState(false)

  // 저장과 시트 내려가기가 둘 다 끝나면 마친다. 저장 중에 먼저 닫아도 기다린다
  useEffect(() => {
    if (!gone) return
    if (message) onDone(message)
    else if (!saving) onClose()
  }, [gone, message, saving, onDone, onClose])

  const show = (next: View) =>
    transition('sheet', () => {
      setEditing(false)
      setView(next)
    })

  async function save(answer: PlanAnswer, done: string) {
    // 비활성화하면 포커스가 빠지니, 실패했을 때 돌려줄 버튼을 기억한다
    const pressed = document.activeElement as HTMLElement
    // 버튼을 바로 비활성화해서 빠르게 두 번 눌러도 한 번만 저장한다
    flushSync(() => setSaving(true))
    try {
      await settlePlan(plan, answer)
      setMessage(done)
    } catch {
      // 시트와 적은 내용은 그대로 두고 다시 누를 수 있게 한다
      flushSync(() => setSaving(false))
      pressed.focus()
      toast.fail('저장을 못 했어. 다시 해볼까?')
    }
  }

  const buy = (deduct: boolean) =>
    save(
      { kind: 'bought', amount: amount!, deduct },
      `${plan.name} ${formatWon(amount!)}을 적어 뒀어`,
    )

  let sheet: {
    tag: string
    title: string
    subtitle?: string
    onBack?: () => void
    body: ReactNode
    footer: ReactNode
  }

  switch (view) {
    case 'choose':
      sheet = {
        tag: '예정지출',
        title: `오늘 ${plan.name} 샀어?`,
        subtitle: `${monthDay(plan.date)}에 사기로 했던 거야`,
        body: (
          <>
            <p className="consult-others__ask consult-due">
              <span>{plan.name}</span>
              <strong>{formatWon(-plan.amount)}</strong>
            </p>
            <div className="consult-choices">
              {[
                {
                  name: '샀어',
                  detail: '통장 잔액에서 뺄게',
                  onClick: () => show('amount'),
                },
                {
                  name: '아직 안 샀어',
                  detail: '구매 예정일을 다시 선택해 줘',
                  onClick: () => show('plan'),
                },
                {
                  name: '이제 안 살래',
                  detail: '살 계획을 취소할게',
                  onClick: () =>
                    save(
                      { kind: 'dropped' },
                      `${plan.name} 살 계획을 취소했어`,
                    ),
                },
              ].map((choice) => (
                <button
                  key={choice.name}
                  type="button"
                  className="consult-card"
                  disabled={saving}
                  onClick={choice.onClick}
                >
                  <span>
                    <strong>{choice.name}</strong>
                    {choice.detail}
                  </span>
                  <Chevron />
                </button>
              ))}
            </div>
          </>
        ),
        footer: <></>,
      }
      break

    case 'amount':
      sheet = {
        tag: '실제 구매 금액',
        title: '얼마에 샀어?',
        subtitle: '금액이 달라졌으면 고쳐 줘',
        body: (
          <AmountCard
            amount={amount}
            balance={balance}
            editing={editing}
            onChange={setAmount}
            onEdit={setEditing}
          />
        ),
        footer: (
          <div className="consult-yesno">
            <Button
              variant="secondary"
              disabled={!amount || saving}
              onClick={() => buy(false)}
            >
              아니
            </Button>
            <Button
              disabled={!amount || amount > balance || saving}
              onClick={() => buy(true)}
            >
              응, 빼 줘
            </Button>
          </div>
        ),
      }
      break

    case 'plan':
      sheet = {
        tag: '예정지출',
        title: '언제 살 거야?',
        subtitle: '그날 다시 물어볼게',
        onBack: () => show('choose'),
        body: (
          <PlanCard
            item={plan.name}
            amount={amount}
            date={date}
            editing={editing}
            onChange={setAmount}
            onEdit={() => setEditing(true)}
            onPickDate={() => show('planDate')}
          />
        ),
        footer: (
          <Button
            fullWidth
            disabled={!amount || saving}
            onClick={() =>
              save(
                { kind: 'moved', amount: amount!, date },
                `${monthDay(date)}로 바꿨어`,
              )
            }
          >
            이날로 바꾸기
          </Button>
        ),
      }
      break

    case 'planDate':
      sheet = {
        tag: '날짜 고르기',
        title: '며칠에 살 거야?',
        onBack: () => show('plan'),
        body: (
          <Calendar
            value={date}
            min={addDays(plan.date, 1)}
            max={LAST_DATE}
            onChange={setDate}
          />
        ),
        footer: (
          <Button fullWidth onClick={() => show('plan')}>
            {monthDay(date)}에 살래
          </Button>
        ),
      }
      break
  }

  if (gone) return null
  const { body, footer, ...rest } = sheet
  return (
    <Sheet
      {...rest}
      footer={() => footer}
      leaving={!!message}
      onClose={() => (saving ? setGone(true) : onClose())}
    >
      <div className="consult-decision" data-view={view} data-due="">
        {body}
      </div>
    </Sheet>
  )
}
