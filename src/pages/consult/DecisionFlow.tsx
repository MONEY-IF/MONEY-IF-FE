import { useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import acorn from '../../assets/consult/acorn.svg'
import Button from '../../components/common/Button'
import AmountInput from './AmountInput'
import Calendar from './Calendar'
import Chevron from './Chevron'
import Confetti from './Confetti'
import { TODAY, type Ask, type Plan } from './consultMock'
import { addDays, daysBetween, monthDay } from './dates'
import { saveDecision, type Decision } from './decisionMock'
import { formatWon } from './formatWon'
import { LAST_DATE, outcomeOn, safePayday, type Outcome } from './judgeMock'
import Popup from './Popup'
import Sheet from './Sheet'
import { transition } from './transition'

type View = 'choose' | 'amount' | 'plan' | 'planDate' | 'later' | 'laterDate'

type DecisionFlowProps = {
  ask: Ask
  balance: number
  /** 첫 판정인지 */
  intro: boolean
  /** 같은 소비라고 답한 적어 둔 일정 */
  same: Plan | null
  /** 다른 방법에서 고른 금액과 날짜. 있으면 '어떻게 할래?'를 건너뛴다 */
  pick?: { amount: number; date: string }
  /** 결정이 저장된 순간 */
  onSaved: (decision: Decision) => void
  onClose: () => void
  onHome: () => void
}

const TOMORROW = addDays(TODAY, 1)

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
    !pick ? 'choose' : pick.date > TODAY ? 'plan' : 'amount',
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
  // 저장하면 시트가 내려간 다음 완료 팝업이 나온다
  const [sheetGone, setSheetGone] = useState(false)
  const [done, setDone] = useState<{
    decision: Decision
    acorns: number
  } | null>(null)

  async function save(decision: Decision) {
    // 버튼을 바로 비활성화해서 빠르게 두 번 눌러도 한 번만 저장한다
    flushSync(() => setSaving(true))
    const acorns = await saveDecision(decision)
    onSaved(decision)
    setDone({ decision, acorns })
  }

  if (sheetGone && !done) return null
  if (sheetGone && done) {
    const { decision, acorns } = done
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
          <Button onClick={() => close(onHome)}>모아의 집으로</Button>
        )}
        onEscape={onHome}
      >
        {kept > 0 && (
          <p className="consult-popup__kept">
            지킨 저축 <strong>{formatWon(kept)}</strong>
          </p>
        )}
      </Popup>
    )
  }

  const choices: { name: string; detail: string; onClick: () => void }[] = [
    {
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
      name: '미룰래',
      detail: '고른 날에 다시 물어볼게',
      onClick: () => show('later'),
    },
    {
      name: '안 살래',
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
    case 'choose':
      sheet = {
        tag: '결정하기',
        title: '어떻게 할래?',
        subtitle: '뭘 골라도 도토리는 똑같이 줄게',
        body: (
          <div className="consult-choices">
            {choices.map((choice) => (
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
        ),
        footer: (close) => (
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
          <>
            <div className="consult-frame">
              <div>
                {editing ? (
                  <AmountInput
                    label="살 금액"
                    placeholder="0"
                    autoFocus
                    value={amount}
                    onChange={setAmount}
                  />
                ) : (
                  <strong>{(amount ?? 0).toLocaleString('ko-KR')}원</strong>
                )}
                <button
                  type="button"
                  disabled={editing && !amount}
                  onClick={() => setEditing(!editing)}
                >
                  {editing ? '다 고쳤어' : '고치기'} <Chevron />
                </button>
              </div>
            </div>
            <div className="consult-ask" aria-live="polite">
              <strong>
                {tooMuch
                  ? '통장 잔액보다 큰 금액이야'
                  : `통장 잔액에서 ${formatWon(amount ?? 0)} 뺄까?`}
              </strong>
              {tooMuch
                ? `통장에는 ${formatWon(balance)}이 있어`
                : `${formatWon(balance)}에서 ${formatWon(balance - (amount ?? 0))}이 돼`}
            </div>
          </>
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
            <div className="consult-card consult-plan">
              <div>
                <span>{ask.item}</span>
                {editing ? (
                  <AmountInput
                    label="살 금액"
                    placeholder="0"
                    autoFocus
                    value={amount}
                    onChange={setAmount}
                  />
                ) : (
                  <button
                    type="button"
                    aria-label={`금액 ${formatWon(amount ?? 0)} 고치기`}
                    onClick={() => setEditing(true)}
                  >
                    {formatWon(amount ?? 0)} <Chevron />
                  </button>
                )}
              </div>
              <div className="consult-dash">
                <span>살 날</span>
                <button
                  type="button"
                  aria-label={`살 날 ${monthDay(planDate)} 고치기`}
                  disabled={!amount}
                  onClick={() => show('planDate')}
                >
                  {monthDay(planDate)} <Chevron />
                </button>
              </div>
            </div>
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
      leaving={!!done}
      // 저장 중에 닫으면 기다렸다가 완료 팝업을 보여준다
      onClose={() => (saving ? setSheetGone(true) : onClose())}
    >
      <div className="consult-decision" data-view={view}>
        {body}
      </div>
    </Sheet>
  )
}
