import type { ReactNode } from 'react'
import Button from '../../components/common/Button'
import Bubble from './Bubble'
import { formatWon } from './formatWon'

type LoadingStepProps = {
  balance: number
  planCount: number
}

function Check() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="11" fill="#77573f" />
      <path
        d="M6 11.5L9.5 14.8L16 8"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

type CheckListProps = LoadingStepProps & {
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
        <span>{formatWon(balance)}</span>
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
export default function LoadingStep({ balance, planCount }: LoadingStepProps) {
  return (
    <>
      <div role="status" className="consult-loading__say">
        <Bubble>계산하고 있어, 잠깐만!</Bubble>
      </div>
      <div className="consult-card consult-loading">
        <div className="consult-loading__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <CheckList
          balance={balance}
          planCount={planCount}
          icon={<i className="consult-loading__spinner" />}
          status="계산하는 중"
        />
      </div>
      <div className="consult-actions consult-bottom">
        <Button disabled>계산하는 중</Button>
      </div>
    </>
  )
}
