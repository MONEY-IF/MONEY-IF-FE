import { Fragment, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Button from '../../components/common/Button'
import NavMenu from '../../components/nav/NavMenu'
import Screen from '../../components/screen/Screen'
import AskStep from './AskStep'
import Bubble from './Bubble'
import {
  clearChat,
  isChatExpired,
  loadChat,
  saveChat,
  touchChat,
  type Round,
  type Step,
  type Turn,
} from './chatStorage'
import Composer from './Composer'
import ConfirmStep from './ConfirmStep'
import { findSamePlan, FUNDS, understand } from './consultMock'
import DecisionFlow from './DecisionFlow'
import DuplicateStep from './DuplicateStep'
import FundsStep from './FundsStep'
import { judge, type Other } from './judgeMock'
import LimitStep from './LimitStep'
import LoadingStep from './LoadingStep'
import { moaImage } from './moaImages'
import OthersStep from './OthersStep'
import Popup from './Popup'
import ResultStep from './ResultStep'
import {
  addPlan,
  isUsedUp,
  recordDecision,
  recordVerdict,
  today,
} from './todayMock'
import { transition } from './transition'
import './ConsultPage.css'

/** 내가 한 말로 새 질문을 만든다 */
function newRound(question: string, balance: number): Round {
  const ask = question ? understand(question) : null
  return {
    question,
    first: today.length === 0,
    ask,
    asksAmount: ask?.amount === null,
    balance,
    plans: FUNDS.plans,
    same: null,
    verdict: null,
  }
}

/** 소비 상담. 30분 동안 아무것도 안 누르면 대화를 지우고 새 채팅방을 연다 */
export default function ConsultPage() {
  const [room, setRoom] = useState(0)

  useEffect(() => {
    const check = () => {
      if (!isChatExpired()) return
      clearChat()
      setRoom((prev) => prev + 1)
    }
    const timer = setInterval(check, 10_000)
    // 다른 앱에 다녀오면 타이머가 멈춰 있을 수 있어서 돌아온 순간에도 본다
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  return <ChatRoom key={room} />
}

/** 채팅방 하나에 대화가 쌓이고, 판정이 끝나면 다음 질문이 이어진다 */
function ChatRoom() {
  const navigate = useNavigate()
  /** 잠깐 나갔다 왔으면 이어갈 대화가 있다 */
  const [saved] = useState(loadChat)
  /** 이어갈 대화 없이 들어왔는데 오늘 3번을 다 썼는지 */
  const [limited] = useState(() => !saved && isUsedUp())
  /** 지금까지 나온 대화. 마지막이 지금 단계 */
  const [turns, setTurns] = useState<Turn[]>(
    saved?.turns ?? [{ round: 0, step: 'ask' }],
  )
  const [rounds, setRounds] = useState<Round[]>(
    saved?.rounds ?? [newRound('', FUNDS.balance)],
  )
  const { step } = turns[turns.length - 1]
  const nth = rounds.length - 1
  const { ask, balance, same, verdict } = rounds[nth]
  const [othersOpen, setOthersOpen] = useState(false)
  /** 다른 방법이나 다른 화면에 다녀오면 이미 본 대화가 다시 떠오르지 않게 한다 */
  const [seen, setSeen] = useState(!!saved)
  /** 스크롤되는 칸 */
  const roomRef = useRef<HTMLElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)
  /** 결정하기 시트가 열려 있으면 값이 있다. pick은 다른 방법에서 골랐을 때만 */
  const [decision, setDecision] = useState<{ pick?: Other['pick'] } | null>(
    null,
  )
  const [leaving, setLeaving] = useState(false)
  /** 적은 내용이 있는데 아직 판정이 안 나온 단계 */
  const judging = ['confirm', 'duplicate', 'funds', 'loading'].includes(step)
  /** 지금 질문의 값을 바꾼다 */
  const update = (change: Partial<Round>) =>
    setRounds((prev) => [...prev.slice(0, -1), { ...prev[nth], ...change }])
  const say = (next: Step) => {
    setSeen(false)
    setTurns([...turns, { round: nth, step: next }])
  }
  /** 판정이 끝난 뒤 같은 채팅방에서 새 질문을 한다. 잔액은 이어서 쓴다 */
  const askAgain = (question: string) => {
    setSeen(false)
    setRounds([...rounds, newRound(question, balance)])
    setTurns([...turns, { round: nth + 1, step: 'confirm' }])
  }
  const moa = moaImage('header')

  useEffect(() => {
    if (turns.length > 1) saveChat({ turns, rounds })
  }, [turns, rounds])

  useEffect(() => {
    if (step !== 'loading' || !ask) return
    // 계산 중에 화면을 떠나면 늦게 온 결과는 버린다
    let left = false
    judge(ask, balance, same).then((result) => {
      if (left) return
      recordVerdict(result, balance)
      setSeen(false)
      // 나가기 팝업도 같이 닫는다. 남겨두면 다음 질문에서 저절로 다시 뜬다
      setLeaving(false)
      setRounds((prev) => [
        ...prev.slice(0, -1),
        { ...prev[nth], verdict: result },
      ])
      // '계산하고 있어'는 결과로 바뀐다
      setTurns((prev) => [...prev.slice(0, -1), { round: nth, step: 'result' }])
    })
    return () => {
      left = true
    }
  }, [step, ask, balance, same, nth])

  // 새 대화가 나오면 따라 내려간다. 길면 내 대답부터, 판정은 버튼까지 보이게 판정부터 보여준다
  useEffect(() => {
    const turn = chatRef.current?.lastElementChild
    if (turns.length === 1 || seen || !(turn instanceof HTMLElement)) return
    turn.focus({ preventScroll: true })
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = step === 'result' ? turn : turn.previousElementSibling
    from?.scrollIntoView({
      behavior: calm ? 'auto' : 'smooth',
    })
  }, [turns, step, seen])

  function openOthers() {
    transition('open', () => {
      setSeen(true)
      setOthersOpen(true)
    })
  }

  // 다른 방법은 맨 위부터, 돌아오면 대화의 끝부터 보여준다
  useEffect(() => {
    if (!othersOpen && !seen) return
    // 낮은 가로 화면에서는 칸이 아니라 페이지가 스크롤된다
    for (const box of [roomRef.current, document.documentElement])
      box?.scrollTo(0, othersOpen ? 0 : box.scrollHeight)
  }, [othersOpen, seen])

  /** 단계마다 내가 한 대답. 다음 단계로 넘어가면 말풍선으로 남는다 */
  function reply(turn: Turn) {
    switch (turn.step) {
      case 'ask':
        return rounds[turn.round].question
      case 'confirm':
        return '맞아, 계산해 줘'
      case 'duplicate':
        return rounds[turn.round].same ? '응, 같은 소비야' : '아니, 다른 소비야'
      case 'funds':
        return '판정해 줘'
      case 'result':
        return rounds[turn.round + 1].question
    }
  }

  function renderTurn(turn: Turn, past: boolean) {
    const { first, ask, asksAmount, balance, plans, verdict } =
      rounds[turn.round]
    if (limited) return <LimitStep />
    if (turn.step === 'ask')
      return (
        <AskStep
          onAsk={(question) => {
            update(newRound(question, balance))
            say('confirm')
          }}
        />
      )
    if (!ask) return null
    const samePlan = findSamePlan(ask)
    switch (turn.step) {
      case 'confirm':
        return (
          <ConfirmStep
            ask={ask}
            asksAmount={asksAmount}
            onChange={(changed) => update({ ask: changed })}
            onConfirm={() => say(samePlan ? 'duplicate' : 'funds')}
          />
        )
      case 'duplicate':
        return (
          samePlan && (
            <DuplicateStep
              ask={ask}
              plan={samePlan}
              onAnswer={(answer) => {
                update({ same: answer ? samePlan : null })
                say('funds')
              }}
            />
          )
        )
      case 'funds':
        return (
          <FundsStep
            first={first}
            past={past}
            balance={balance}
            keep={FUNDS.keep}
            plans={plans}
            onChangeBalance={(changed) => update({ balance: changed })}
            onAddPlan={(plan) => update({ plans: addPlan(plan) })}
            onJudge={() => say('loading')}
          />
        )
      case 'loading':
        return <LoadingStep balance={balance} planCount={plans.length} />
      case 'result':
        return (
          verdict && (
            <>
              <ResultStep
                verdict={verdict}
                onOpenOthers={openOthers}
                onDecide={() => setDecision({})}
              />
              {!past &&
                (isUsedUp() ? (
                  <Composer locked />
                ) : (
                  <Composer
                    placeholder="다른 것도 물어봐도 돼"
                    onSend={askAgain}
                  />
                ))}
            </>
          )
        )
    }
  }

  return (
    <div
      className="consult"
      onClickCapture={touchChat}
      onKeyDownCapture={touchChat}
      onInputCapture={touchChat}
    >
      <Screen
        theme="yellow"
        title={othersOpen ? '다른 방법' : '소비 상담'}
        subtitle={
          othersOpen
            ? '저축을 지키는 방법을 찾아 봤어'
            : '사기 전에 모아에게 물어봐!'
        }
        onBack={
          othersOpen
            ? () => transition('back', () => setOthersOpen(false))
            : undefined
        }
        mascot={moa && <img className="consult__moa" src={moa} alt="" />}
      >
        <main ref={roomRef} className="consult__steps">
          <div
            ref={chatRef}
            className="consult-chat"
            role="log"
            hidden={othersOpen}
          >
            {turns.map((turn, i) => {
              const past = i < turns.length - 1
              return (
                <Fragment key={`${turn.round}-${turn.step}`}>
                  {/* 지난 단계는 보기만 한다. 판정 그래프만 다시 열 수 있다 */}
                  <fieldset
                    className="consult-turn"
                    disabled={past && turn.step !== 'result'}
                    data-past={past || undefined}
                    tabIndex={-1}
                    data-enter={(!past && !seen) || undefined}
                  >
                    {renderTurn(turn, past)}
                  </fieldset>
                  {past && <Bubble mine>{reply(turn)}</Bubble>}
                </Fragment>
              )
            })}
          </div>
          {othersOpen && verdict && (
            <OthersStep
              verdict={verdict}
              onDecide={(pick) => setDecision({ pick })}
            />
          )}
        </main>
        {decision && ask && (
          <DecisionFlow
            ask={ask}
            balance={balance}
            same={same}
            pick={decision.pick}
            onSaved={(decision) => {
              recordDecision(decision)
              clearChat()
            }}
            onClose={() => setDecision(null)}
            onHome={() => navigate('/')}
          />
        )}
        {leaving && judging && (
          <Popup
            title="지금 나가면 판정이 중단돼"
            detail={
              <>
                적은 내용은 사라지고,
                <br />
                오늘 횟수는 줄지 않아
              </>
            }
            actions={(close) => (
              <>
                <Button
                  variant="secondary"
                  onClick={() =>
                    close(() => {
                      clearChat()
                      navigate('/')
                    })
                  }
                >
                  나갈래
                </Button>
                <Button onClick={() => close(() => setLeaving(false))}>
                  계속할래
                </Button>
              </>
            )}
            onEscape={() => setLeaving(false)}
          />
        )}
      </Screen>
      <NavMenu
        current="consult"
        // 꾸미기, 내 정보, 저축 기록은 화면이 생기면 연결한다
        onSelect={(tab) => {
          if (tab !== 'home') return
          if (judging) setLeaving(true)
          else navigate('/')
        }}
        onRecord={() => {}}
      />
    </div>
  )
}
