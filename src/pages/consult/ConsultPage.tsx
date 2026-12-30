import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import NavMenu from '../../components/nav/NavMenu'
import Screen from '../../components/screen/Screen'
import AskStep from './AskStep'
import ConfirmStep from './ConfirmStep'
import { findSamePlan, FUNDS, understand, type Ask } from './consultMock'
import DuplicateStep from './DuplicateStep'
import FundsStep from './FundsStep'
import { judge, type Verdict } from './judgeMock'
import LoadingStep from './LoadingStep'
import { moaImage } from './moaImages'
import OthersStep from './OthersStep'
import ResultStep from './ResultStep'
import './ConsultPage.css'

type Step =
  'ask' | 'confirm' | 'duplicate' | 'funds' | 'loading' | 'result' | 'others'

/** 소비 상담. 물어보기부터 판정 결과까지 한 화면에서 단계만 바뀐다 */
export default function ConsultPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('ask')
  const [question, setQuestion] = useState('')
  const [ask, setAsk] = useState<Ask | null>(null)
  const [balance, setBalance] = useState(FUNDS.balance)
  const [same, setSame] = useState(false)
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const samePlan = ask && findSamePlan(ask)
  const moa = moaImage('header')
  const stepsRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (step !== 'loading' || !ask) return
    // 계산 중에 화면을 떠나면 늦게 온 결과는 버린다
    let left = false
    judge(ask, balance, same).then((result) => {
      if (left) return
      setVerdict(result)
      setStep('result')
    })
    return () => {
      left = true
    }
  }, [step, ask, balance, same])

  // 단계가 바뀌면 맨 위부터 보여준다
  useEffect(() => {
    // 낮은 가로 화면에서는 본문이 아니라 페이지가 스크롤된다
    stepsRef.current?.parentElement?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [step])

  return (
    <div className="consult">
      <Screen
        theme="yellow"
        title={step === 'others' ? '다른 방법' : '소비 상담'}
        subtitle={
          step === 'others'
            ? '저축을 지키는 방법을 찾아 봤어'
            : '사기 전에 모아에게 물어봐!'
        }
        onBack={step === 'others' ? () => setStep('result') : undefined}
        mascot={moa && <img className="consult__moa" src={moa} alt="" />}
      >
        <main ref={stepsRef} className="consult__steps">
          {step === 'ask' && (
            <AskStep
              onAsk={(text) => {
                setQuestion(text)
                setAsk(understand(text))
                setStep('confirm')
              }}
            />
          )}
          {step === 'confirm' && ask && (
            <ConfirmStep
              question={question}
              ask={ask}
              onChange={setAsk}
              onConfirm={() => {
                setSame(false)
                setStep(samePlan ? 'duplicate' : 'funds')
              }}
            />
          )}
          {step === 'duplicate' && ask && samePlan && (
            <DuplicateStep
              ask={ask}
              plan={samePlan}
              onAnswer={(answer) => {
                setSame(answer)
                setStep('funds')
              }}
            />
          )}
          {step === 'funds' && (
            <FundsStep
              balance={balance}
              keep={FUNDS.keep}
              plans={FUNDS.plans}
              onChangeBalance={setBalance}
              onJudge={() => setStep('loading')}
            />
          )}
          {step === 'loading' && (
            <LoadingStep balance={balance} planCount={FUNDS.plans.length} />
          )}
          {step === 'result' && verdict && (
            <ResultStep
              verdict={verdict}
              onOpenOthers={() => setStep('others')}
            />
          )}
          {step === 'others' && verdict && <OthersStep verdict={verdict} />}
        </main>
      </Screen>
      <NavMenu
        current="consult"
        // 꾸미기, 내 정보, 저축 기록은 화면이 생기면 연결한다
        onSelect={(tab) => tab === 'home' && navigate('/')}
        onRecord={() => {}}
      />
    </div>
  )
}
