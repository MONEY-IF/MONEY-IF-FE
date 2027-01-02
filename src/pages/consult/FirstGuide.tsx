import type { VerdictLevel } from './judgeMock'
import { LEVELS } from './levels'
import { Face } from './ResultStep'

const STEPS = ['뭘 살지', '내 돈', '결과']

/** 첫 판정에서 지금 몇 번째를 하는지. now는 0부터 */
export function Guide({ now }: { now: number }) {
  return (
    <section className="consult-frame consult-guide">
      <div>
        <h2>세 가지만 하면 끝나!</h2>
        <ol>
          {STEPS.map((step, i) => (
            <li key={step} aria-current={i === now ? 'step' : undefined}>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** 나올 수 있는 판정 네 가지. 첫 판정 PC의 옆 칸에만 있다 */
export function Levels() {
  return (
    <ul className="consult-levels">
      {(Object.keys(LEVELS) as VerdictLevel[]).map((level) => (
        <li key={level} className="consult-result" data-level={level}>
          <Face level={level} />
          <p>
            <strong>{LEVELS[level].name}</strong>
            {LEVELS[level].line.replace('!', '')}
          </p>
        </li>
      ))}
    </ul>
  )
}
