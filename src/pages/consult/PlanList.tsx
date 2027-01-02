import income from '../../assets/consult/income.svg'
import living from '../../assets/consult/living.svg'
import saving from '../../assets/consult/saving.svg'
import shield from '../../assets/consult/shield.svg'
import trip from '../../assets/consult/trip.svg'
import Chevron from './Chevron'
import type { Plan } from './consultMock'
import { shortWon } from './formatWon'

const ICONS = { income, saving, trip, living }

/** 아직 안 적은 줄 */
const BLANKS: { kind: Plan['kind']; name: string; when: string }[] = [
  { kind: 'income', name: '들어오는 돈', when: '알바비, 월급, 용돈' },
  { kind: 'saving', name: '저축 목표', when: '' },
  { kind: 'trip', name: '나갈 돈', when: '여행, 월세, 구독' },
  { kind: 'living', name: '하루 생활비', when: '밥값, 교통비' },
]

export type Writable = 'income' | 'trip' | 'living' | 'keep'

type PlanListProps = {
  plans: Plan[]
  keep: number
  /** 첫 판정에서만. 줄을 눌러 적거나, at 자리에 적은 일정을 고친다 */
  onWrite?: (kind: Writable, at?: number) => void
}

/** 계산에 쓰는 일정과 마지노선 */
export default function PlanList({ plans, keep, onWrite }: PlanListProps) {
  const numbered = plans.map((plan, at) => ({ ...plan, at }))
  const rows = onWrite
    ? BLANKS.flatMap((blank) => {
        const written = numbered.filter((p) => p.kind === blank.kind)
        return written.length
          ? written
          : [{ ...blank, amount: null, at: undefined }]
      })
    : numbered

  const keepRow = (
    <>
      <img src={shield} alt="" />
      <span>마지노선 · 통장에 꼭 남길 돈</span>
      <strong>{shortWon(keep)}</strong>
    </>
  )

  return (
    <>
      <ul className="consult-dash">
        {rows.map(({ kind, name, when, amount, at }, i) => {
          const row = (
            <>
              <img src={ICONS[kind]} alt="" />
              <p>
                <b>{name}</b> <span>{when}</span>
              </p>
              {amount === null ? (
                <em>
                  적기 <Chevron />
                </em>
              ) : (
                <strong data-income={amount > 0 || undefined}>
                  {amount > 0 ? '+' : amount < 0 && '-'}
                  {shortWon(amount)}
                </strong>
              )}
            </>
          )
          // 저축 목표는 가입할 때 정하고, 적은 예정지출을 고치는 방법은 시안이 나오면 붙인다
          const canWrite =
            onWrite && kind !== 'saving' && (kind !== 'trip' || amount === null)
          return (
            <li key={i}>
              {canWrite ? (
                <button type="button" onClick={() => onWrite(kind, at)}>
                  {row}
                </button>
              ) : (
                row
              )}
            </li>
          )
        })}
      </ul>
      {onWrite ? (
        <button
          type="button"
          className="consult-keep"
          onClick={() => onWrite('keep')}
        >
          {keepRow}
        </button>
      ) : (
        <p className="consult-keep">{keepRow}</p>
      )}
    </>
  )
}
