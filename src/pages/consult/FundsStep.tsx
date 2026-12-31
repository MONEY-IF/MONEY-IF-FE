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
import PlanSheet from './PlanSheet'
import Popup from './Popup'

const ICONS = { income, saving, trip, living }

type FundsStepProps = {
  /** 처음 하는 상담인지 */
  first: boolean
  /** 이미 지나간 단계인지 */
  past: boolean
  balance: number
  keep: number
  plans: Plan[]
  onChangeBalance: (balance: number) => void
  onAddPlan: (plan: Plan) => void
  onJudge: () => void
}

/** 표에서는 딱 떨어지는 '원'을 빼고 부호를 붙인다. +70만, -1만, -9,600원 */
function shortWon(won: number) {
  return formatWon(Math.abs(won)).replace(/ 원$/, '')
}

/** 3-4 판정 재료. 통장 잔액과 계산에 쓰는 일정을 확인한다 */
export default function FundsStep({
  first,
  past,
  balance,
  keep,
  plans,
  onChangeBalance,
  onAddPlan,
  onJudge,
}: FundsStepProps) {
  const [draft, setDraft] = useState<number | null>(null)
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  /** 계좌 연결 팝업. 실제 연결은 아직 없어서 준비 중만 알린다 */
  const [linking, setLinking] = useState<'ask' | 'soon' | null>(null)
  /** 두 번째 상담부터 잔액이 그대로인지 먼저 묻는다 */
  const [checking, setChecking] = useState(!first && !past)

  return (
    <>
      <Bubble>
        {first
          ? '처음 한 번만 적으면, 다음부터는 잔액만 확인하면 돼'
          : '이번에도 잔액만 확인해 줘'}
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
        {!editing && (
          <button
            type="button"
            className="consult-pill consult-pill--fill"
            onClick={() => setLinking('ask')}
          >
            계좌 연결
          </button>
        )}
      </form>

      <section className="consult-card consult-plans">
        <h2 className="consult-card__title">계산에 쓰는 일정</h2>
        <ul className="consult-dash">
          {plans.map((plan, i) => (
            <li key={i}>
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
        <button
          type="button"
          className="consult-add"
          onClick={() => setAdding(true)}
        >
          + 수입·지출 추가
        </button>
      </section>

      <div className="consult-actions consult-bottom">
        <Button disabled={editing} onClick={onJudge}>
          판정하기
        </Button>
      </div>

      {adding && (
        <PlanSheet onAdd={onAddPlan} onClose={() => setAdding(false)} />
      )}

      {linking === 'ask' && (
        <Popup
          title="계좌를 연결할까?"
          detail={
            <>
              연결하면 잔액을
              <br />
              매번 안 적어도 돼
            </>
          }
          even
          actions={(close) => (
            <>
              <Button
                variant="secondary"
                onClick={() => close(() => setLinking(null))}
              >
                나중에
              </Button>
              <Button onClick={() => close(() => setLinking('soon'))}>
                연결할래
              </Button>
            </>
          )}
          onEscape={() => setLinking(null)}
        />
      )}
      {linking === 'soon' && (
        <Popup
          title="준비 중"
          actions={(close) => (
            <Button onClick={() => close(() => setLinking(null))}>닫기</Button>
          )}
          onEscape={() => setLinking(null)}
        />
      )}

      {checking && (
        <Popup
          title="잔액이 지금도 맞아?"
          even
          actions={(close) => (
            <>
              <Button
                variant="secondary"
                onClick={() =>
                  close(() => {
                    setChecking(false)
                    setDraft(balance)
                    setEditing(true)
                  })
                }
              >
                수정할래
              </Button>
              <Button onClick={() => close(() => setChecking(false))}>
                맞아
              </Button>
            </>
          )}
          onEscape={() => setChecking(false)}
        >
          <div className="consult-popup__balance">
            <img src={wallet} alt="" />
            <p>
              지금 통장 잔액
              <strong>{formatWon(balance)}</strong>
            </p>
          </div>
        </Popup>
      )}
    </>
  )
}
