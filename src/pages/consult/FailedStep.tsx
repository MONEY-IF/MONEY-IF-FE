import { useContext } from 'react'
import Button from '../../components/common/Button'
import Bubble from './Bubble'
import { Alert } from './CheckIcons'
import type { Plan } from './consultMock'
import { CheckList } from './LoadingStep'
import SideCheck from './SideCheck'
import { SideContext } from './sideContext'
import SidePart from './SidePart'
import './ChatStates.css'

type FailedStepProps = {
  balance: number
  keep: number
  plans: Plan[]
  onEdit: () => void
  onRetry: () => void
}

/** 계산을 끝내지 못했을 때. 결과가 나와야 1회로 세서 횟수는 줄지 않는다 */
export default function FailedStep({
  balance,
  keep,
  plans,
  onEdit,
  onRetry,
}: FailedStepProps) {
  const side = useContext(SideContext)
  return (
    <>
      <div role="alert" className="consult-failed__say">
        <Bubble>앗, 계산을 끝내지 못했어</Bubble>
        <Bubble>적은 건 그대로 있고, 횟수도 안 줄었어</Bubble>
      </div>
      <SidePart tag="계산 멈춤">
        {side ? (
          <SideCheck balance={balance} keep={keep} plans={plans} failed />
        ) : (
          <div className="consult-card consult-loading consult-failed">
            <CheckList
              balance={balance}
              planCount={plans.length}
              icon={<Alert />}
              status="아직 계산하지 못했어"
            />
          </div>
        )}
        <div className="consult-actions consult-bottom">
          <Button variant="secondary" onClick={onEdit}>
            고칠래
          </Button>
          <Button onClick={onRetry}>다시 계산해 줘</Button>
        </div>
      </SidePart>
    </>
  )
}
