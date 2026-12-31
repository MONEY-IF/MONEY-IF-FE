import { useState } from 'react'
import income from '../../assets/consult/income.svg'
import living from '../../assets/consult/living.svg'
import saving from '../../assets/consult/saving.svg'
import shield from '../../assets/consult/shield.svg'
import trip from '../../assets/consult/trip.svg'
import wallet from '../../assets/consult/wallet.svg'
import Button from '../../components/common/Button'
import AmountInput from './AmountInput'
import Bubble from './Bubble'
import type { Plan } from './consultMock'
import { formatWon } from './formatWon'

const ICONS = { income, saving, trip, living }

type FundsStepProps = {
  /** 이 채팅방에서 처음 하는 판정인지 */
  first: boolean
  balance: number
  keep: number
  plans: Plan[]
  onChangeBalance: (balance: number) => void
  onJudge: () => void
}

/** 표에서는 딱 떨어지는 '원'을 빼고 부호를 붙인다. +70만, -1만, -9,600원 */
function shortWon(won: number) {
  return formatWon(Math.abs(won)).replace(/ 원$/, '')
}

/** 3-4 판정 재료. 통장 잔액과 계산에 쓰는 일정을 확인한다 */
export default function FundsStep({
  first,
  balance,
  keep,
  plans,
  onChangeBalance,
  onJudge,
}: FundsStepProps) {
  const [draft, setDraft] = useState<number | null>(null)
  const [editing, setEditing] = useState(false)

  return (
    <>
      <Bubble>
        {first
          ? '처음 한 번만 적으면, 다음부터는 잔액만 확인하면 돼'
          : '잔액이 지금도 맞아?'}
      </Bubble>

      <form
        className="consult-card consult-balance"
        onSubmit={(e) => {
          e.preventDefault()
          if (editing && draft !== null) onChangeBalance(draft)
          else setDraft(balance)
          setEditing(!editing)
        }}
      >
        <img src={wallet} alt="" />
        <div>
          <span>지금 통장 잔액</span>
          <strong>
            {editing ? (
              <AmountInput
                label="지금 통장 잔액"
                placeholder="0"
                autoFocus
                value={draft}
                onChange={setDraft}
              />
            ) : (
              formatWon(balance)
            )}
          </strong>
        </div>
        <button
          type="submit"
          className="consult-pill"
          disabled={editing && draft === null}
        >
          {editing ? '저장' : '수정'}
        </button>
        {/* 계좌 연결 팝업은 공통 팝업(#4)이 나오면 붙인다 */}
        {!editing && (
          <button type="button" className="consult-pill consult-pill--fill">
            계좌 연결
          </button>
        )}
      </form>

      <section className="consult-card consult-plans">
        <h2 className="consult-card__title">계산에 쓰는 일정</h2>
        <ul className="consult-dash">
          {plans.map((plan) => (
            <li key={plan.name}>
              <img src={ICONS[plan.kind]} alt="" />
              <p>
                <b>{plan.name}</b> <span>{plan.when}</span>
              </p>
              <strong data-income={plan.amount > 0 || undefined}>
                {plan.amount > 0 ? '+' : '-'}
                {shortWon(plan.amount)}
              </strong>
            </li>
          ))}
        </ul>
        <p className="consult-keep">
          <img src={shield} alt="" />
          <span>마지노선 · 통장에 꼭 남길 돈</span>
          <strong>{shortWon(keep)}</strong>
        </p>
        {/* 수입·지출 추가 시트는 공통 팝업(#4)이 나오면 붙인다 */}
        <button type="button" className="consult-add">
          + 수입·지출 추가
        </button>
      </section>

      <div className="consult-actions consult-bottom">
        <Button disabled={editing} onClick={onJudge}>
          판정하기
        </Button>
      </div>
    </>
  )
}
