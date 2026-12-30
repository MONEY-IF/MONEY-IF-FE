import Button from '../../components/common/Button'
import Bubble from './Bubble'
import { TODAY, type Ask, type Plan } from './consultMock'
import { formatWon } from './formatWon'

type DuplicateStepProps = {
  ask: Ask
  /** 금액이 같은 적어둔 일정 */
  plan: Plan
  onAnswer: (same: boolean) => void
}

/** 3-3 같은 소비인지 확인. 같으면 한 번만 계산한다 */
export default function DuplicateStep({
  ask,
  plan,
  onAnswer,
}: DuplicateStepProps) {
  const [, month, day] = ask.date.split('-').map(Number)

  return (
    <>
      <Bubble mine>맞아, 계산해 줘</Bubble>
      <Bubble>잠깐, 하나만 더 확인할게!</Bubble>

      <section className="consult-card consult-duplicate">
        <h2>모두 같은 소비야?</h2>
        <ul>
          <li>
            <strong>{ask.date === TODAY ? '오늘' : `${month}/${day}`}</strong>
            <span>지금 사려는 것</span>
            <b>{ask.item}</b>
            <b>{formatWon(ask.amount ?? 0)}</b>
          </li>
          <li>
            <strong>{plan.when}</strong>
            <span>적어둔 일정</span>
            <b>{plan.name}</b>
            <b>{formatWon(-plan.amount)}</b>
          </li>
        </ul>
        <p>같으면 한 번만 계산할게</p>
      </section>

      <div className="consult-actions consult-bottom">
        <Button variant="secondary" onClick={() => onAnswer(true)}>
          같아
        </Button>
        <Button onClick={() => onAnswer(false)}>달라</Button>
      </div>
    </>
  )
}
