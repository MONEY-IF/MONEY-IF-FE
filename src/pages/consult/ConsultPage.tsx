import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import {
  useNavigate,
  useSearchParams,
  type NavigateOptions,
} from 'react-router'
import Button from '../../components/common/Button'
import NavMenu from '../../components/nav/NavMenu'
import Screen from '../../components/screen/Screen'
import { toast } from '../../components/toast/toast'
import { useWide } from '../../hooks/useWide'
import { mockHome } from '../home/homeMock'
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
import { ResumeLine, Thinking } from './ChatStates'
import Composer from './Composer'
import ConfirmStep from './ConfirmStep'
import { DUE_PLAN, findSamePlan, FUNDS, LATER, understand } from './consultMock'
import { monthDay } from './dates'
import DecisionFlow from './DecisionFlow'
import DueSheet from './DueSheet'
import DuplicateStep from './DuplicateStep'
import Examples from './Examples'
import FailedStep from './FailedStep'
import FirstFundsStep from './FirstFundsStep'
import { Levels } from './FirstGuide'
import FundsStep from './FundsStep'
import HistoryDrawer from './HistoryDrawer'
import { keepChat, lastDayOf, loadHistory, type PastChat } from './historyMock'
import HistoryPanel from './HistoryPanel'
import { judge, type Other, type Verdict } from './judgeMock'
import LimitStep from './LimitStep'
import LoadingStep from './LoadingStep'
import { moaImage } from './moaImages'
import OthersStep from './OthersStep'
import PastChatView from './PastChatView'
import Popup from './Popup'
import ResultStep from './ResultStep'
import { SideContext } from './sideContext'
import { SidePanel } from './SidePart'
import {
  isFirst,
  isFirstDone,
  isUsedUp,
  recordDecision,
  recordVerdict,
  setKeep,
  startConsult,
  startFirst,
  today,
  writePlan,
} from './todayMock'
import { transition } from './transition'
import './ConsultPage.css'

/** 내가 한 말로 새 질문을 만든다 */
function newRound(question: string, balance: number | null): Round {
  const ask = question ? understand(question) : null
  return {
    question,
    first: today.length === 0 && !isFirstDone(),
    intro: isFirst(),
    ask,
    asksAmount: ask?.amount === null,
    balance,
    keep: FUNDS.keep,
    plans: FUNDS.plans,
    same: null,
    verdict: null,
  }
}

/** 이어갈 대화를 찾는다. 없으면 첫 판정인지 보통 상담인지 정하고 새로 시작한다 */
function openRoom(first: boolean) {
  const saved = loadChat()
  if (saved && (saved.rounds[0].intro || !first)) return saved
  // 첫 판정은 한 번만 한다. 하다가 나갔으면 다음에도 첫 판정부터 한다
  const undone = !isFirstDone() && (first || isFirst())
  if (undone || FUNDS.balance === null) startFirst()
  else startConsult()
  return null
}

/** 소비 상담. 30분 동안 아무것도 안 누르면 대화를 지우고 새 채팅방을 연다 */
export default function ConsultPage({ first = false }: { first?: boolean }) {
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

  return (
    <ChatRoom
      key={room}
      first={first}
      onRestart={() =>
        transition('back', () => {
          clearChat()
          setRoom((prev) => prev + 1)
        })
      }
    />
  )
}

/** 채팅방 하나에 대화가 쌓이고, 판정이 끝나면 다음 질문이 이어진다 */
function ChatRoom({
  first,
  onRestart,
}: {
  first: boolean
  /** 하던 상담을 지우고 새로 물어본다 */
  onRestart: () => void
}) {
  const navigate = useNavigate()
  /** 잠깐 나갔다 왔으면 이어갈 대화가 있다 */
  const [saved] = useState(() => openRoom(first))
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
  const { ask, intro, same, verdict } = rounds[nth]
  const balance = rounds[nth].balance ?? 0
  const [othersOpen, setOthersOpen] = useState(false)
  /** 다른 방법이나 다른 화면에 다녀오면 이미 본 대화가 다시 떠오르지 않게 한다 */
  const [seen, setSeen] = useState(!!saved)
  /** 돌아와서 아직 아무 대답도 안 했는지. 기다리던 답이 도착한 것은 대답이 아니다 */
  const [resumed, setResumed] = useState(!!saved)
  /** 스크롤되는 칸 */
  const roomRef = useRef<HTMLElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)
  /** 결정하기 시트가 열려 있으면 값이 있다. pick은 다른 방법에서 골랐을 때, others는 PC에서 다른 방법을 열 때만 */
  const [decision, setDecision] = useState<{
    pick?: Other['pick']
    others?: Verdict
  } | null>(null)
  const [leaving, setLeaving] = useState(false)
  /** 적은 내용이 있는데 아직 판정이 안 나온 단계 */
  const judging = !['ask', 'result'].includes(step)
  /** 지금 질문의 값을 바꾼다 */
  const update = (change: Partial<Round>) =>
    setRounds((prev) => [...prev.slice(0, -1), { ...prev[nth], ...change }])
  const say = (next: Step) => {
    setSeen(false)
    setResumed(false)
    setTurns([...turns, { round: nth, step: next }])
  }
  /** 기다리던 말풍선을 다음 단계로 바꾼다 */
  const swap = useCallback((next: Step) => {
    setSeen(false)
    setTurns((prev) => [
      ...prev.slice(0, -1),
      { ...prev[prev.length - 1], step: next },
    ])
  }, [])
  const askFirst = (question: string) => {
    update(newRound(question, rounds[nth].balance))
    say('thinking')
  }
  /** 같은 채팅방에서 새 질문을 한다. 잔액은 이어서 쓴다 */
  const askAgain = (question: string) => {
    setSeen(false)
    setResumed(false)
    setRounds([...rounds, newRound(question, rounds[nth].balance)])
    setTurns([...turns, { round: nth + 1, step: 'thinking' }])
  }
  /** 미뤄 둔 고민을 오늘 산다고 보고 바로 다시 계산한다. 판정까지 본 대화는 남기고 이어서 한다 */
  const recalculate = () => {
    const keep = step === 'result'
    const round = keep ? nth + 1 : 0
    const next = { ...newRound(LATER.question, FUNDS.balance), first: false }
    const steps: Step[] = keep
      ? ['funds', 'loading']
      : ['ask', 'funds', 'loading']
    setLaterOpen(false)
    // 새로고침하거나 돌아와도 다시 묻지 않게 주소에서 ?later를 뺀다
    navigate('/consult', { replace: true })
    setSeen(false)
    setRounds(keep ? [...rounds, next] : [next])
    setTurns([
      ...(keep ? turns : []),
      ...steps.map((step) => ({ round, step })),
    ])
  }
  /** PC에서는 채팅방 오른쪽에 옆 칸이 있다 */
  const side = useWide()
  /** PC에서 채팅방 아래에 입력창 대신 그 단계의 버튼이 있는지 */
  const docked = side && (step === 'result' || (intro && step === 'funds'))
  /** 지금 단계의 카드와 버튼이 들어가는 옆 칸 자리. 비어 있으면 이전 대화나 첫 판정 예시가 보인다 */
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  /** 이전 대화 목록. 불러오는 중이면 null */
  const [history, setHistory] = useState<PastChat[] | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  /** 다시 보고 있는 이전 대화 */
  const [pastChat, setPastChat] = useState<PastChat | null>(null)
  // 알림에서 열지 상담을 열 때 바로 물을지 정해지기 전까지는 주소에 ?due, ?later를 붙여서 본다
  const [params] = useSearchParams()
  const [dueOpen, setDueOpen] = useState(params.has('due'))
  const [laterOpen, setLaterOpen] = useState(params.has('later'))
  const moa = moaImage(intro ? 'header-baby' : 'header')
  const toHome = (options?: NavigateOptions) =>
    transition('back', () => navigate('/', options))
  /** 판정이 나오기 전이면 먼저 물어본다 */
  const goHome = () => (judging ? setLeaving(true) : toHome())

  useEffect(() => {
    if (turns.length > 1) saveChat({ turns, rounds })
  }, [turns, rounds])

  useEffect(() => {
    if (step !== 'thinking') return
    // 말을 이해하는 시간을 흉내 낸다. API가 나오면 응답을 기다린다
    const timer = setTimeout(() => swap('confirm'), 900)
    return () => clearTimeout(timer)
  }, [step, swap])

  useEffect(() => {
    // 나갈지 묻는 동안에는 결과를 받지 않는다. 계속하면 다시 계산한다
    if (step !== 'loading' || !ask || leaving) return
    // 계산 중에 화면을 떠나면 늦게 온 결과는 버린다
    let left = false
    judge(ask, balance, same).then(
      (result) => {
        if (left) return
        recordVerdict(result, balance)
        setRounds((prev) => [
          ...prev.slice(0, -1),
          { ...prev[nth], verdict: result },
        ])
        swap('result')
      },
      () => {
        if (!left) swap('failed')
      },
    )
    return () => {
      left = true
    }
  }, [step, ask, balance, same, nth, leaving, swap])

  // 새 대화가 나오면 따라 내려간다. 길면 내 대답부터, 판정은 버튼까지 보이게 판정부터 보여준다
  useEffect(() => {
    const turn = chatRef.current?.lastElementChild
    if (turns.length === 1 || seen || !(turn instanceof HTMLElement)) return
    turn.focus({ preventScroll: true })
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const from =
      step === 'result' || docked ? turn : turn.previousElementSibling
    from?.scrollIntoView({
      behavior: calm ? 'auto' : 'smooth',
    })
  }, [turns, step, seen, docked])

  function openOthers() {
    transition('open', () => {
      setSeen(true)
      setOthersOpen(true)
    })
  }

  useEffect(() => {
    if (side && !intro && !history) loadHistory().then(setHistory)
  }, [side, intro, history])

  function openHistory() {
    setHistoryOpen(true)
    if (!history) loadHistory().then(setHistory)
  }

  // 다른 방법과 이전 대화는 맨 위부터, 돌아오면 대화의 끝부터 보여준다
  useEffect(() => {
    const away = othersOpen || !!pastChat
    if (!away && !seen) return
    // 낮은 가로 화면에서는 칸이 아니라 페이지가 스크롤된다
    for (const box of [roomRef.current, document.documentElement])
      box?.scrollTo(0, away ? 0 : box.scrollHeight)
  }, [othersOpen, pastChat, seen])

  /** 단계마다 내가 한 대답. 다음 단계로 넘어가면 말풍선으로 남는다 */
  function reply(turn: Turn, next: Turn) {
    // 답하는 대신 새로 물어봤을 때. 판정을 본 뒤이거나 PC에서 입력창에 적었을 때다
    if (next.round !== turn.round) return rounds[next.round].question
    switch (turn.step) {
      case 'ask':
        return rounds[turn.round].question
      case 'confirm':
        return '맞아, 계산해 줘'
      case 'duplicate':
        return rounds[turn.round].same ? '같아' : '달라'
      case 'funds':
        return '판정해 줘'
    }
  }

  function renderTurn(turn: Turn, past: boolean) {
    const { first, ask, asksAmount, balance, keep, plans, verdict } =
      rounds[turn.round]
    if (limited) return <LimitStep onOpenHistory={openHistory} />
    if (turn.step === 'ask')
      return (
        <AskStep intro={intro} onAsk={askFirst} onOpenHistory={openHistory} />
      )
    if (!ask) return null
    const samePlan = findSamePlan(ask)
    switch (turn.step) {
      case 'thinking':
        return <Thinking />
      case 'confirm':
        return (
          <ConfirmStep
            intro={intro}
            ask={ask}
            asksAmount={asksAmount}
            balance={balance ?? 0}
            keep={keep}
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
              balance={balance ?? 0}
              keep={keep}
              onAnswer={(answer) => {
                update({ same: answer ? samePlan : null })
                say('funds')
              }}
            />
          )
        )
      case 'funds':
        return intro ? (
          <FirstFundsStep
            balance={balance}
            keep={keep}
            plans={plans}
            onChangeBalance={(changed) => update({ balance: changed })}
            onChangeKeep={(changed) => {
              setKeep(changed)
              update({ keep: changed })
            }}
            onWritePlan={(plan, at) => update({ plans: writePlan(plan, at) })}
            onJudge={() => say('loading')}
          />
        ) : (
          <FundsStep
            first={first}
            past={past}
            balance={balance ?? 0}
            keep={keep}
            plans={plans}
            onChangeBalance={(changed) => update({ balance: changed })}
            onAddPlan={(plan) => update({ plans: writePlan(plan) })}
            onJudge={() => say('loading')}
          />
        )
      case 'loading':
        return <LoadingStep balance={balance ?? 0} keep={keep} plans={plans} />
      case 'failed':
        return (
          <FailedStep
            balance={balance ?? 0}
            keep={keep}
            plans={plans}
            // 바로 앞의 잔액과 일정으로 돌아가서 고친다
            onEdit={() => {
              setSeen(false)
              setResumed(false)
              setTurns(turns.slice(0, -1))
            }}
            onRetry={() => {
              setResumed(false)
              swap('loading')
            }}
          />
        )
      case 'result':
        return (
          verdict && (
            <>
              <ResultStep
                verdict={verdict}
                onOpenOthers={() =>
                  side ? setDecision({ others: verdict }) : openOthers()
                }
                onDecide={() => setDecision({})}
              />
              {!past &&
                !intro &&
                !side &&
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

  let header: { title: string; subtitle?: string; onBack?: () => void } = {
    title: '소비 상담',
    subtitle: intro
      ? '첫 소비 상담, 함께 시작해 보자!'
      : '사기 전에 모아에게 물어봐!',
    onBack: intro && !side ? goHome : undefined,
  }
  if (othersOpen)
    header = {
      title: '다른 방법',
      subtitle: '저축을 지키는 방법을 찾아봤어',
      onBack: () => transition('back', () => setOthersOpen(false)),
    }
  const closePast = () => transition('back', () => setPastChat(null))
  if (pastChat)
    header = {
      title: '이전 대화',
      // 산 날에 쓸 문구는 시안에 없다
      subtitle: [
        pastChat.decision !== 'buy' && '이날에는 구매하지 않았어',
        side && `${monthDay(lastDayOf(pastChat))}까지 볼 수 있어`,
      ]
        .filter(Boolean)
        .join(' · '),
      onBack: side ? undefined : closePast,
    }

  return (
    <div
      className="consult"
      data-intro={intro || undefined}
      data-side={side || undefined}
      data-past={!!pastChat || undefined}
      onClickCapture={touchChat}
      onKeyDownCapture={touchChat}
      onInputCapture={touchChat}
    >
      <Screen
        theme="yellow"
        {...header}
        mascot={moa && <img className="consult__moa" src={moa} alt="" />}
      >
        {/* 긴 대화는 끝부터 보여서 스크롤되는 칸 밖에 둔다. 이어서 답하면 사라진다 */}
        {!!saved && !othersOpen && !pastChat && (
          <ResumeLine hidden={!resumed} onRestart={onRestart} />
        )}
        <main ref={roomRef} className="consult__steps">
          <div
            ref={chatRef}
            className="consult-chat"
            role="log"
            hidden={othersOpen || !!pastChat}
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
                    <SideContext
                      value={
                        side ? { slot: past || pastChat ? null : slot } : null
                      }
                    >
                      {renderTurn(turn, past)}
                    </SideContext>
                  </fieldset>
                  {past && <Bubble mine>{reply(turn, turns[i + 1])}</Bubble>}
                </Fragment>
              )
            })}
          </div>
          {othersOpen && verdict && !pastChat && (
            <OthersStep
              verdict={verdict}
              onDecide={(pick) => setDecision({ pick })}
            />
          )}
          {pastChat && (
            <SideContext value={side ? { slot } : null}>
              <PastChatView
                key={pastChat.id}
                chat={pastChat}
                onOpenList={openHistory}
              />
            </SideContext>
          )}
        </main>
        {/* PC 판정 화면은 입력창 자리에 다른 방법 보기와 결정하기가, 첫 판정의 내 돈은 판정하기가 있다 */}
        {side && !docked && !pastChat && (
          <Composer
            {...(limited
              ? { locked: true }
              : step === 'thinking'
                ? { locked: 'waiting' }
                : {
                    placeholder: '뭔지, 얼마인지 적어 줘',
                    onSend: step === 'ask' ? askFirst : askAgain,
                  })}
          />
        )}
        {decision && ask && (
          <DecisionFlow
            ask={ask}
            balance={balance}
            intro={intro}
            same={same}
            {...decision}
            onSaved={(decision) => {
              recordDecision(decision, ask.item, same)
              if (verdict) {
                keepChat({
                  question: rounds[nth].question,
                  verdict,
                  decision: decision.kind,
                })
                loadHistory().then(setHistory)
              }
              clearChat()
            }}
            onClose={() => setDecision(null)}
            onHome={toHome}
          />
        )}
        {historyOpen && (
          <HistoryDrawer
            chats={history}
            current={pastChat?.id}
            onPick={(chat) => {
              setSeen(true)
              setPastChat(chat)
            }}
            onClose={() => setHistoryOpen(false)}
          />
        )}
        {laterOpen && (
          <DecisionFlow
            ask={understand(LATER.question)}
            balance={FUNDS.balance ?? 0}
            intro={false}
            same={null}
            again={{
              since: LATER.since,
              usedUp: isUsedUp(),
              onRecalc: recalculate,
              onDone: (message) => {
                setLaterOpen(false)
                // 뒤로 가도 이미 대답한 것을 다시 묻지 않게 한다
                toHome({ replace: true })
                toast.done(message)
              },
            }}
            onClose={() => setLaterOpen(false)}
          />
        )}
        {dueOpen && (
          <DueSheet
            plan={DUE_PLAN}
            balance={FUNDS.balance ?? 0}
            onClose={() => setDueOpen(false)}
            onDone={(message) => {
              setDueOpen(false)
              // 뒤로 가도 이미 대답한 것을 다시 묻지 않게 한다
              toHome({ replace: true })
              toast.done(message)
            }}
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
                    close(() =>
                      transition('back', () => {
                        clearChat()
                        navigate('/')
                      }),
                    )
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
      {side && (
        <>
          <div ref={setSlot} className="consult-slot" />
          {intro ? (
            <SidePanel tag="예시">
              <Examples intro disabled={step !== 'ask'} onAsk={askFirst} />
              <Levels />
            </SidePanel>
          ) : (
            <HistoryPanel
              chats={history}
              current={pastChat?.id}
              onPick={(chat) =>
                transition('open', () => {
                  setSeen(true)
                  setPastChat(chat)
                })
              }
              onBack={closePast}
            />
          )}
        </>
      )}
      {/* 첫 판정을 하는 동안 휴대폰에서는 메뉴를 숨긴다 */}
      {(side || !intro) && (
        <NavMenu
          current="consult"
          // 꾸미기, 내 정보, 저축 기록은 화면이 생기면 연결한다
          onSelect={(tab) => {
            if (tab === 'home') goHome()
          }}
          onRecord={() => {}}
          info={{ ...mockHome.counters, ...mockHome.pcMenu }}
        />
      )}
    </div>
  )
}
