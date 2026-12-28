import { useState } from 'react'
import { useNavigate } from 'react-router'
import NavMenu from '../../components/nav/NavMenu'
import Screen from '../../components/screen/Screen'
import AskStep from './AskStep'
import ConfirmStep from './ConfirmStep'
import { findSamePlan, FUNDS, understand, type Ask } from './consultMock'
import DuplicateStep from './DuplicateStep'
import FundsStep from './FundsStep'
import { moaImage } from './moaImages'
import './ConsultPage.css'

type Step = 'ask' | 'confirm' | 'duplicate' | 'funds'

/** 소비 상담. 물어보기부터 판정 결과까지 한 화면에서 단계만 바뀐다 */
export default function ConsultPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('ask')
  const [question, setQuestion] = useState('')
  const [ask, setAsk] = useState<Ask | null>(null)
  const [balance, setBalance] = useState(FUNDS.balance)
  const samePlan = ask && findSamePlan(ask)
  const moa = moaImage('header')

  return (
    <div className="consult">
      <Screen
        theme="yellow"
        title="소비 상담"
        subtitle="사기 전에 모아에게 물어봐!"
        mascot={moa && <img className="consult__moa" src={moa} alt="" />}
      >
        <main className="consult__steps">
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
              onConfirm={() => setStep(samePlan ? 'duplicate' : 'funds')}
            />
          )}
          {step === 'duplicate' && ask && samePlan && (
            // 같다/다르다는 판정 API가 나오면 함께 보낸다
            <DuplicateStep
              ask={ask}
              plan={samePlan}
              onAnswer={() => setStep('funds')}
            />
          )}
          {step === 'funds' && (
            <FundsStep
              balance={balance}
              keep={FUNDS.keep}
              plans={FUNDS.plans}
              onChangeBalance={setBalance}
              onJudge={() => {}}
            />
          )}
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
