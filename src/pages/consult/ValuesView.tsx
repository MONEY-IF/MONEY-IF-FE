import type { ReactNode } from 'react'
import Bubble from './Bubble'
import type { UsedValue, Verdict } from './judgeMock'
import { conclude, incomeNotice, total } from './verdictText'
import Won from './Won'

function Values({ values }: { values: UsedValue[] }) {
  return (
    <dl className="consult-card">
      {values.map(({ label, amount }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{amount === null ? '멈췄을 때 0원' : <Won won={amount} />}</dd>
        </div>
      ))}
    </dl>
  )
}

type ValuesViewProps = {
  verdict: Verdict
  face: ReactNode
}

/** 3-7 계산 내역. 가장 위험한 날까지 들어오고 나가는 돈을 보여준다 */
export default function ValuesView({ verdict, face }: ValuesViewProps) {
  const { level, moneyIn, moneyOut } = verdict
  const [title, detail] = conclude(verdict)
  const notice = incomeNotice(verdict)

  return (
    <div className="consult-values">
      {face}
      <div>
        <Bubble>내 돈은 {total(moneyIn)}이야</Bubble>
        <Values values={moneyIn} />
        <Bubble>
          {level === 'safe' ? '그중에' : '그런데'} {total(moneyOut)}이 나가
        </Bubble>
        <Values values={moneyOut} />
        <div className="consult-values__end">
          <strong>{title}</strong>
          <p>{detail}</p>
        </div>
        {notice && <Bubble>{notice}</Bubble>}
      </div>
    </div>
  )
}
