import { useContext, type ReactNode } from 'react'
import Button from '../../components/common/Button'
import Bubble from './Bubble'
import { Check } from './CheckIcons'
import type { Plan } from './consultMock'
import SideCheck from './SideCheck'
import { SideContext } from './sideContext'
import SidePart from './SidePart'
import Won from './Won'

type LoadingStepProps = {
  balance: number
  keep: number
  plans: Plan[]
}

type CheckListProps = {
  balance: number
  planCount: number
  /** 남는 돈 줄의 아이콘과 상태 */
  icon: ReactNode
  status: string
}

/** 계산에 쓰는 것과 남는 돈. 계산 중과 계산을 못 끝냈을 때 같이 쓴다 */
export function CheckList({
  balance,
  planCount,
  icon,
  status,
}: CheckListProps) {
  return (
    <ul>
      <li className="consult-dash">
        <Check />
        <b>통장 잔액</b>
        <span>
          <Won won={balance} />
        </span>
      </li>
      <li className="consult-dash">
        <Check />
        <b>계산에 쓰는 일정</b>
        <span>{planCount}개</span>
      </li>
      <li className="consult-dash">
        {icon}
        <b>남는 돈</b>
        <span>{status}</span>
      </li>
    </ul>
  )
}

/** 계산 중 */
export default function LoadingStep({
  balance,
  keep,
  plans,
}: LoadingStepProps) {
  const side = useContext(SideContext)
  return (
    <>
      <div role="status" className="consult-loading__say">
        <Bubble>계산하고 있어, 잠깐만!</Bubble>
      </div>
      <SidePart tag="계산하는 중">
        {side ? (
          <SideCheck balance={balance} keep={keep} plans={plans} />
        ) : (
          <div className="consult-card consult-loading">
            <CheckList
              balance={balance}
              planCount={plans.length}
              icon={<i className="consult-loading__spinner" />}
              status="계산하는 중"
            />
          </div>
        )}
        <div className="consult-actions consult-bottom">
          <Button disabled>계산하는 중</Button>
        </div>
      </SidePart>
    </>
  )
}
