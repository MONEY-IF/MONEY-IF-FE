import type { ReactNode } from 'react'
import Bubble from './Bubble'
import { monthDay } from './dates'
import { formatWon } from './formatWon'
import type { UsedValue, Verdict } from './judgeMock'
import Sheet from './Sheet'

const total = (values: UsedValue[]) =>
  formatWon(values.reduce((sum, value) => sum + (value.amount ?? 0), 0))

function Values({ values }: { values: UsedValue[] }) {
  return (
    <dl className="consult-card">
      {values.map(({ label, amount }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{amount === null ? '멈췄을 때 0원' : formatWon(amount)}</dd>
        </div>
      ))}
    </dl>
  )
}

/** 결론의 [제목, 설명] */
function conclude(verdict: Verdict): [string, string] {
  const { level, low, emptyDate, keep, amount, available } = verdict
  const day = monthDay(low.date)
  const left = formatWon(Math.abs(low.left))
  const gap = formatWon(Math.abs(available - amount))
  const empty = emptyDate && `${monthDay(emptyDate)}엔 0원이 돼`

  switch (level) {
    case 'safe':
      return [`${day}에도 ${left}이 남아`, `꼭 남길 돈을 빼도 ${gap} 여유야`]
    case 'savings':
      return empty
        ? [empty, `꼭 남길 ${formatWon(keep)}이 모자라`]
        : [
            `${day}엔 ${left}이 남아`,
            `꼭 남길 돈이 ${formatWon(keep - low.left)} 모자라`,
          ]
    case 'line':
      return [`${day}엔 ${left}만 남아`, `꼭 남길 ${formatWon(keep)}보다 적어`]
    case 'short':
      return [empty ?? '', `${day}까지 ${left}이 모자라`]
  }
}

type ValuesSheetProps = {
  verdict: Verdict
  face: ReactNode
  onBack: () => void
  onClose: () => void
}

/** 3-7 계산에 쓴 값. 가장 위험한 날까지 들어오고 나가는 돈을 보여준다 */
export default function ValuesSheet({
  verdict,
  face,
  onBack,
  onClose,
}: ValuesSheetProps) {
  const { level, moneyIn, moneyOut, nextIncome } = verdict
  const [title, detail] = conclude(verdict)

  return (
    <Sheet
      tag="계산에 쓴 값"
      title="모아가 계산해 봤어"
      onBack={onBack}
      onClose={onClose}
    >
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
          {(level === 'line' || level === 'short') && (
            <Bubble>
              {nextIncome.label}는 {Number(nextIncome.date.slice(8))}일에 들어와
            </Bubble>
          )}
        </div>
      </div>
    </Sheet>
  )
}
