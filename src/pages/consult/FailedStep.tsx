import Button from '../../components/common/Button'
import Bubble from './Bubble'
import { CheckList } from './LoadingStep'
import './ChatStates.css'

type FailedStepProps = {
  balance: number
  planCount: number
  onEdit: () => void
  onRetry: () => void
}

/** 계산을 끝내지 못했을 때. 결과가 나와야 1회로 세서 횟수는 줄지 않는다 */
export default function FailedStep({
  balance,
  planCount,
  onEdit,
  onRetry,
}: FailedStepProps) {
  return (
    <>
      <div role="alert" className="consult-failed__say">
        <Bubble>앗, 계산을 끝내지 못했어</Bubble>
        <Bubble>적은 건 그대로 있고, 횟수도 안 줄었어</Bubble>
      </div>
      <div className="consult-card consult-loading consult-failed">
        <CheckList
          balance={balance}
          planCount={planCount}
          icon={
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              <path
                d="M11 3.2V12.4M11 18.6V18.7"
                stroke="#a8344a"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </svg>
          }
          status="아직 계산하지 못했어"
        />
      </div>
      <div className="consult-actions consult-bottom">
        <Button variant="secondary" onClick={onEdit}>
          고칠래
        </Button>
        <Button onClick={onRetry}>다시 계산해 줘</Button>
      </div>
    </>
  )
}
