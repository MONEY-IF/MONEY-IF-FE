import { useState } from 'react'
import Button from '../../components/common/Button'
import Bubble from './Bubble'
import EffectValue from './EffectValue'
import { formatWon } from './formatWon'
import type { Other, Verdict } from './judgeMock'
import { transition } from './transition'

/** 3-8 다른 방법. 카드를 누르면 바뀌는 것이 펼쳐지고, 한 번에 하나만 펼쳐진다 */
export default function OthersStep({
  verdict,
  onDecide,
}: {
  verdict: Verdict
  onDecide: (pick: Other['pick']) => void
}) {
  const [opened, setOpened] = useState<string | null>(null)
  const { item, amount, available, others } = verdict

  return (
    <div className="consult-others">
      <p className="consult-others__ask">
        <span>
          {item} {formatWon(amount)}
        </span>
        <strong>{formatWon(amount - available)} 초과</strong>
      </p>
      {others.length === 0 && (
        <Bubble>지금은 저축을 지키면서 살 방법을 못 찾았어</Bubble>
      )}
      {others.map((other) => (
        <details
          key={other.title}
          open={other.title === opened}
          className="consult-card"
        >
          <summary
            onClick={(e) => {
              e.preventDefault()
              transition('card', () =>
                setOpened(other.title === opened ? null : other.title),
              )
            }}
          >
            <div>
              <h2>{other.title}</h2>
              <p>{other.detail}</p>
            </div>
            <span data-cut={other.savingCut > 0 || undefined}>
              {other.savingCut > 0
                ? `저축 ${formatWon(other.savingCut).replace(/ 원$/, '')} 줄어`
                : '저축 그대로'}
            </span>
          </summary>
          <dl className="consult-dash">
            {other.effects.map((effect) => (
              <div key={effect.label}>
                <dt>{effect.label}</dt>
                <EffectValue {...effect} />
              </div>
            ))}
          </dl>
          <Button fullWidth onClick={() => onDecide(other.pick)}>
            이걸로 결정
          </Button>
        </details>
      ))}
    </div>
  )
}
