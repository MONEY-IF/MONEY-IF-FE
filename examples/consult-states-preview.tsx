import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import Screen from '../src/components/screen/Screen'
import Bubble from '../src/pages/consult/Bubble'
import {
  DayChanged,
  ResumeLine,
  Thinking,
} from '../src/pages/consult/ChatStates'
import { FUNDS } from '../src/pages/consult/consultMock'
import FailedStep from '../src/pages/consult/FailedStep'
import LoadingStep from '../src/pages/consult/LoadingStep'
import '../src/pages/consult/ConsultPage.css'

const funds = { balance: 900_000, keep: FUNDS.keep, plans: FUNDS.plans }
const STATES = ['다시 왔을 때', '생각 중', '날짜 바뀜', '계산 중', '계산 실패']

/** 주소 뒤에 ?state=1 처럼 적으면 그 상태로 열린다 */
function Preview() {
  const [state, setState] = useState(
    Number(new URLSearchParams(location.search).get('state')),
  )
  const question = <Bubble mine>오늘 30만 원짜리 헤드폰 사도 돼?</Bubble>

  return (
    <div className="consult">
      <Screen
        theme="yellow"
        title="소비 상담"
        subtitle="사기 전에 모아에게 물어봐!"
      >
        <main className="consult__steps">
          {state === 0 && (
            <>
              <ResumeLine onRestart={() => setState(1)} />
              {question}
              <Bubble>이렇게 이해했어. 맞아?</Bubble>
            </>
          )}
          {state === 1 && (
            <>
              {question}
              <Thinking />
            </>
          )}
          {state === 2 && (
            <>
              {question}
              <DayChanged day="11월 13일" />
            </>
          )}
          {state === 3 && <LoadingStep {...funds} />}
          {state === 4 && (
            <FailedStep
              {...funds}
              onEdit={() => setState(0)}
              onRetry={() => setState(3)}
            />
          )}
        </main>
      </Screen>
      <nav style={{ position: 'fixed', top: 8, left: 24 }}>
        {STATES.map((name, i) => (
          <button key={name} type="button" onClick={() => setState(i)}>
            {name}
          </button>
        ))}
      </nav>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
)
