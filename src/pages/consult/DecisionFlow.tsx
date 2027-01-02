import { useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import acorn from '../../assets/consult/acorn.svg'
import Button from '../../components/common/Button'
import { toast } from '../../components/toast/toast'
import AmountCard from './AmountCard'
import Calendar from './Calendar'
import Chevron from './Chevron'
import Confetti from './Confetti'
import { TODAY, type Ask, type Plan } from './consultMock'
import { addDays, daysBetween, monthDay } from './dates'
import { saveAgain, saveDecision, type Decision } from './decisionMock'
import { formatWon } from './formatWon'
import {
  LAST_DATE,
  outcomeOn,
  safePayday,
  type Other,
  type Outcome,
  type Verdict,
} from './judgeMock'
import OthersStep from './OthersStep'
import PlanCard from './PlanCard'
import Popup from './Popup'
import Sheet from './Sheet'
import { transition } from './transition'

type View =
  'others' | 'choose' | 'amount' | 'plan' | 'planDate' | 'later' | 'laterDate'

type DecisionFlowProps = {
  ask: Ask
  balance: number
  /** 첫 판정인지 */
  intro: boolean
  /** 같은 소비라고 답한 적어 둔 일정 */
  same: Plan | null
  /** 다른 방법에서 고른 금액과 날짜. 있으면 '어떻게 할래?'를 건너뛴다 */
  pick?: Other['pick']
  /** PC에서는 다른 방법도 이 창에서 고른다. 있으면 그것부터 보여준다 */
  others?: Verdict
  /** 3-16 미뤄 둔 고민을 다시 물을 때. 완료 팝업 대신 홈에서 안내를 보여준다 */
  again?: {
    /** 미룬 날 */
    since: string
    /** 오늘 3번을 다 써서 다시 계산할 수 없는지 */
    usedUp: boolean
    onRecalc: () => void
    onDone: (message: string) => void
  }
  /** 결정이 저장된 순간 */
  onSaved?: (decision: Decision) => void
  onClose: () => void
  onHome?: () => void
}

const TOMORROW = addDays(TODAY, 1)

/** 고른 방법을 이어서 확인할 화면 */
const viewOf = (pick: Other['pick']) => (pick.date > TODAY ? 'plan' : 'amount')

/** 그날 사면 어떻게 되는지 짧게 */
function outcomeText({ level, savingCut }: Outcome) {
  if (level === 'safe') return '저축 그대로'
  if (level === 'savings')
    return `저축 ${formatWon(savingCut).replace(/ 원$/, '')} 줄어`
  return level === 'line' ? '마지노선을 넘어' : '돈이 모자라'
}

/** 달력 아래에 쓰는 문장 */
function outcomeSentence({ level, savingCut }: Outcome) {
  if (level === 'safe') return '이날 사면 저축을 지킬 수 있어'
  if (level === 'savings')
    return `이날 사면 저축이 ${formatWon(savingCut)} 줄어`
  return level === 'line'
    ? '이날 사도 마지노선을 넘어'
    : '이날 사도 돈이 모자라'
}

/** 3-9 결정하기. 시트 하나에서 내용만 바뀌고, 저장하면 완료 팝업이 나온다 */
export default function DecisionFlow({
  ask,
  balance,
  intro,
  same,
  pick,
  others,
  again,
  onSaved,
  onClose,
  onHome,
}: DecisionFlowProps) {
  const outcome = (date: string, amount = ask.amount) =>
    outcomeOn({ ...ask, amount, date }, balance, same)
  const now = outcome(ask.date)
  const recommended = safePayday(ask, balance, same)

  // 3일 뒤, 1주 뒤. 추천 날짜와 겹치거나 계산할 수 없는 먼 날은 뺀다
  const laterDates = [3, 7]
    .map((days) => addDays(ask.date, days))
    .filter((date) => date !== recommended && date <= LAST_DATE)

  const [view, setView] = useState<View>(
    others ? 'others' : pick ? viewOf(pick) : 'choose',
  )
  const [amount, setAmount] = useState<number | null>(
    pick?.amount ?? ask.amount,
  )
  const [editing, setEditing] = useState(false)
  const [planDate, setPlanDate] = useState(() => {
    if (pick && pick.date > TODAY) return pick.date
    return ask.date > TODAY ? ask.date : addDays(TODAY, 30)
  })
  const [laterDate, setLaterDate] = useState(
    recommended ?? laterDates[0] ?? LAST_DATE,
  )
  // 추천일로 옮길 때만 달력을 새로 열어 그 달을 보여준다
  const [jump, setJump] = useState(0)
  /** 시트 안에서 화면을 바꾼다 */
  const show = (next: View) =>
    transition('sheet', () => {
      setEditing(false)
      setView(next)
    })
  const [saving, setSaving] = useState(false)
  /** '다시 계산해 줘'를 눌러서 시트가 내려가는 중인지 */
  const [recalc, setRecalc] = useState(false)
  // 저장하면 시트가 내려간 다음 완료 팝업이 나온다
  const [sheetGone, setSheetGone] = useState(false)
  const [done, setDone] = useState<{
    decision: Decision
    acorns: number
    guideAcorns: number
  } | null>(null)

  async function save(decision: Decision) {
    // 비활성화하면 포커스가 빠지니, 실패했을 때 돌려줄 버튼을 기억한다
    const pressed = document.activeElement as HTMLElement
    // 버튼을 바로 비활성화해서 빠르게 두 번 눌러도 한 번만 저장한다
    flushSync(() => setSaving(true))
    try {
      const reward = again
        ? (await saveAgain(), { acorns: 0, guideAcorns: 0 })
        : await saveDecision(decision)
      onSaved?.(decision)
      setDone({ decision, ...reward })
    } catch {
      // 시트와 적은 내용은 그대로 두고 다시 누를 수 있게 한다
      flushSync(() => setSaving(false))
      pressed.focus()
      toast.fail('저장을 못 했어. 다시 해볼까?')
    }
  }

  /** 미뤄 둔 고민에 답한 다음 홈에서 보여줄 안내 */
  let message = ''
  if (again && done?.decision.kind === 'later')
    message = `${monthDay(done.decision.date)}에 다시 물어볼게`
  else if (again && done)
    message =
      now.savingCut > 0
        ? `저축 ${formatWon(now.savingCut)}을 지켰어!`
        : '저축을 지키기로 했어'

  const onAgainDone = again?.onDone
  useEffect(() => {
    if (!sheetGone) return
    // 저장 중에 시트를 닫았는데 실패하면 판정으로 돌아간다
    if (!saving) onClose()
    else if (message) onAgainDone?.(message)
  }, [sheetGone, saving, message, onClose, onAgainDone])

  if (sheetGone && (again || !done)) return null
  if (sheetGone && done) {
    const { decision, acorns, guideAcorns } = done
    const goHome = () => {
      onHome?.()
      toast.reward(guideAcorns, '시작 가이드 완료')
    }
    let detail = intro
      ? `통장에 ${formatWon(balance)} 그대로 있어`
      : '저축을 지키기로 했어'
    let kept = decision.kind === 'skip' ? now.savingCut : 0
    if (decision.kind === 'buy')
      detail = decision.deduct
        ? `통장 잔액은 이제 ${formatWon(balance - decision.amount)}이야`
        : `통장 잔액은 ${formatWon(balance)} 그대로야`
    if (decision.kind === 'plan')
      detail = decision.save
        ? `${monthDay(decision.date)} 예정지출에 적어 뒀어`
        : '예정지출에는 넣지 않았어'
    if (decision.kind === 'later') {
      detail = '고른 날 저녁 7시에 다시 물어볼게'
      if (outcome(decision.date).level === 'safe') kept = now.savingCut
    }

    return (
      <Popup
        icon={
          <>
            <img src={acorn} alt="" data-empty={acorns === 0 || undefined} />
            {acorns > 0 && <Confetti />}
          </>
        }
        title={acorns > 0 ? `도토리 ${acorns}개를 받았어!` : '결정을 적어 뒀어'}
        detail={acorns > 0 ? detail : '오늘 판정 도토리는 다 받았어'}
        actions={(close) => (
          <Button onClick={() => close(goHome)}>모아의 집으로</Button>
        )}
        onEscape={goHome}
      >
        {kept > 0 && (
          <p className="consult-popup__kept">
            지킨 저축 <strong>{formatWon(kept)}</strong>
          </p>
        )}
      </Popup>
    )
  }

  const choices: {
    name: string
    detail: string
    disabled?: boolean
    onClick: () => void
  }[] = [
    again
      ? {
          name: '다시 계산해 줘',
          detail: '오늘의 상담 횟수 1회를 사용해 다시 계산할게',
          disabled: again.usedUp,
          onClick: () => setRecalc(true),
        }
      : {
          name: '살래',
          detail: {
            safe: intro
              ? '저축은 그대로 지킬 수 있어'
              : '저축을 지키면서 살 수 있어',
            savings: `이번 달 저축이 ${formatWon(now.savingCut)} 줄어`,
            line: '저축을 멈춰도 마지노선을 넘어',
            short: '저축을 멈춰도 돈이 모자라',
          }[now.level],
          onClick: () => show(ask.date > TODAY ? 'plan' : 'amount'),
        },
    {
      name: again ? '더 미룰래' : '미룰래',
      detail: again ? '다시 물어볼 날을 골라 줘' : '고른 날에 다시 물어볼게',
      onClick: () => show('later'),
    },
    {
      name: again ? '이제 안 살래' : '안 살래',
      detail:
        now.savingCut > 0
          ? `저축 ${formatWon(now.savingCut)}을 지켜`
          : intro
            ? `${formatWon(ask.amount ?? 0)}을 그대로 남겨`
            : '저축을 그대로 지켜',
      onClick: () => save({ kind: 'skip' }),
    },
  ]

  const calendar = (
    value: string,
    onChange: (date: string) => void,
    // 살 돈이 바뀌었으면 바뀐 금액으로 본다
    won = ask.amount,
  ) => {
    const best = safePayday({ ...ask, amount: won }, balance, same)
    return (
      <>
        <Calendar
          key={jump}
          value={value}
          min={TOMORROW}
          max={value > LAST_DATE ? value : LAST_DATE}
          onChange={onChange}
        />
        <p className="consult-card consult-calendar__outcome">
          {outcomeSentence(outcome(value, won))}
          {best && best !== value && (
            <button
              type="button"
              onClick={() =>
                transition('sheet', () => {
                  onChange(best)
                  setJump(jump + 1)
                })
              }
            >
              추천일로 <Chevron />
            </button>
          )}
        </p>
      </>
    )
  }

  const tooMuch = (amount ?? 0) > balance
  let sheet: {
    tag: string
    title: string
    subtitle?: string
    onBack?: () => void
    body: ReactNode
    footer: (close: () => void) => ReactNode
  }

  switch (view) {
    case 'others':
      sheet = {
        tag: '다른 방법',
        title: '저축을 지키는 방법이야',
        body: others && (
          <OthersStep
            verdict={others}
            onDecide={(pick) => {
              setAmount(pick.amount)
              if (pick.date > TODAY) setPlanDate(pick.date)
              show(viewOf(pick))
            }}
          />
        ),
        footer: () => <></>,
      }
      break

    case 'choose':
      sheet = {
        ...(again
          ? {
              tag: '미뤄 둔 고민',
              title: `${ask.item}, 아직 사고 싶어?`,
              subtitle: `${monthDay(again.since)}에 미뤄 둔 고민이야`,
            }
          : {
              tag: '결정하기',
              title: '어떻게 할래?',
              subtitle: '뭘 골라도 도토리는 똑같이 줄게',
            }),
        body: (
          <>
            {again && (
              <p className="consult-others__ask consult-due">
                <span>{ask.item}</span>
                <strong>{formatWon(ask.amount ?? 0)}</strong>
              </p>
            )}
            <div className="consult-choices">
              {choices.map((choice) => (
                <button
                  key={choice.name}
                  type="button"
                  className="consult-card"
                  disabled={saving || recalc || choice.disabled}
                  data-off={choice.disabled || undefined}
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
        footer: (close) =>
          again ? (
            <></>
          ) : (
            <button
              type="button"
              className="consult-textbutton"
              disabled={saving}
              onClick={close}
            >
              조금 더 고민할래
            </button>
          ),
      }
      break

    case 'amount':
      sheet = {
        tag: '쓸 금액',
        title: '얼마에 살 거야?',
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
        footer: () => (
          <>
            <div className="consult-yesno">
              <Button
                variant="secondary"
                disabled={!amount || saving}
                onClick={() =>
                  save({ kind: 'buy', amount: amount!, deduct: false })
                }
              >
                아니
              </Button>
              <Button
                disabled={!amount || tooMuch || saving}
                onClick={() =>
                  save({ kind: 'buy', amount: amount!, deduct: true })
                }
              >
                응, 빼 줘
              </Button>
            </div>
            <button
              type="button"
              className="consult-textbutton"
              disabled={!amount || saving}
              onClick={() => show('plan')}
            >
              나중에 살 거야
            </button>
          </>
        ),
      }
      break

    case 'plan':
      sheet = {
        tag: '예정지출',
        title: '언제 살 거야?',
        subtitle: '그날 빠질 돈으로 미리 적어 둘게',
        onBack: () => show('amount'),
        body: (
          <>
            <PlanCard
              item={ask.item}
              amount={amount}
              date={planDate}
              editing={editing}
              onChange={setAmount}
              onEdit={() => setEditing(true)}
              onPickDate={() => show('planDate')}
            />
            <div className="consult-ask">
              <strong>예정지출에 넣을까?</strong>
              통장 잔액 {formatWon(balance)}은 그대로야
            </div>
          </>
        ),
        footer: () => (
          <div className="consult-yesno">
            {[false, true].map((yes) => (
              <Button
                key={String(yes)}
                variant={yes ? 'primary' : 'secondary'}
                disabled={!amount || saving}
                onClick={() =>
                  save({
                    kind: 'plan',
                    amount: amount!,
                    date: planDate,
                    save: yes,
                  })
                }
              >
                {yes ? '응, 넣어 줘' : '아니'}
              </Button>
            ))}
          </div>
        ),
      }
      break

    case 'planDate':
      sheet = {
        tag: '날짜 고르기',
        title: '며칠에 살 거야?',
        onBack: () => show('plan'),
        body: calendar(planDate, setPlanDate, amount),
        footer: () => (
          <Button fullWidth onClick={() => show('plan')}>
            {monthDay(planDate)}에 살래
          </Button>
        ),
      }
      break

    case 'later':
      sheet = {
        tag: '날짜 고르기',
        title: '언제 다시 볼까?',
        subtitle: '고른 날 저녁 7시에 알려 줄게',
        body: (
          <div className="consult-later">
            {recommended && (
              <label className="consult-later__best">
                <span>
                  <small>모아 추천</small>
                  <strong>{monthDay(recommended)}</strong>
                  저축을 그대로 지킬 수 있어
                </span>
                <input
                  type="radio"
                  name="later"
                  checked={laterDate === recommended}
                  onChange={() => setLaterDate(recommended)}
                />
              </label>
            )}
            <div className="consult-card">
              {laterDates.map((date) => {
                const days = daysBetween(TODAY, date)
                const result = outcome(date)
                return (
                  <label key={date}>
                    <strong>{monthDay(date)}</strong>
                    <span>{days === 7 ? '1주 뒤' : `${days}일 뒤`}</span>
                    <em data-safe={result.level === 'safe' || undefined}>
                      {outcomeText(result)}
                    </em>
                    <input
                      type="radio"
                      name="later"
                      checked={laterDate === date}
                      onChange={() => setLaterDate(date)}
                    />
                  </label>
                )
              })}
              <button type="button" onClick={() => show('laterDate')}>
                직접 고르기 <Chevron />
              </button>
            </div>
          </div>
        ),
        footer: () => (
          <Button
            fullWidth
            disabled={saving}
            onClick={() => save({ kind: 'later', date: laterDate })}
          >
            이날로 미룰래
          </Button>
        ),
      }
      break

    case 'laterDate':
      sheet = {
        tag: '날짜 고르기',
        title: '며칠에 다시 볼까?',
        onBack: () => {
          // 목록에 없는 날을 골랐다가 돌아가면 추천 날짜로 되돌린다
          if (laterDate !== recommended && !laterDates.includes(laterDate))
            setLaterDate(recommended ?? laterDates[0] ?? LAST_DATE)
          show('later')
        },
        body: calendar(laterDate, setLaterDate),
        footer: () => (
          <Button
            fullWidth
            disabled={saving}
            onClick={() => save({ kind: 'later', date: laterDate })}
          >
            {monthDay(laterDate)}로 미룰래
          </Button>
        ),
      }
      break
  }

  const { body, ...rest } = sheet
  return (
    <Sheet
      {...rest}
      leaving={!!done || recalc}
      // 저장 중에 닫으면 기다렸다가 완료 팝업을 보여준다
      onClose={() => {
        if (recalc) again?.onRecalc()
        else if (saving) setSheetGone(true)
        else onClose()
      }}
    >
      <div
        className="consult-decision"
        data-view={view}
        data-due={again ? '' : undefined}
      >
        {body}
      </div>
    </Sheet>
  )
}
