import { useState } from 'react'
import wallet from '../../assets/consult/wallet.svg'
import Button from '../../components/common/Button'
import AmountInput from './AmountInput'
import Bubble from './Bubble'
import type { Plan } from './consultMock'
import { toPlan } from './plan/planDraft'
import PlanEditor from './plan/PlanEditor'
import PlanList from './PlanList'
import Popup from './Popup'
import SidePart from './SidePart'
import { transition } from './transition'
import Won from './Won'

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
  /** 방금 추가한 일정 */
  const [added, setAdded] = useState<Plan | null>(null)
  /** 계좌 연결 팝업. 실제 연결은 아직 없어서 준비 중만 알린다 */
  const [linking, setLinking] = useState<'ask' | 'soon' | null>(null)
  /** 두 번째 상담부터 잔액이 그대로인지 먼저 묻는다 */
  const [checking, setChecking] = useState(!first && !past)

  return (
    <>
      <Bubble>
        {added
          ? `${added.name}도 계산에 넣었어!`
          : first
            ? '처음 한 번만 적으면, 다음부터는 잔액만 확인하면 돼'
            : '이번에도 잔액만 확인해 줘'}
      </Bubble>

      <SidePart tag="계산에 쓰는 정보">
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
                <Won won={balance} />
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
          <PlanList plans={plans} keep={keep} added={added} />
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
      </SidePart>

      {adding && (
        <PlanEditor
          onSave={(entry) => {
            const plan = toPlan(entry)
            transition('close', () => {
              onAddPlan(plan)
              setAdded(plan)
              setAdding(false)
            })
          }}
          onClose={() => transition('close', () => setAdding(false))}
        />
      )}

      {linking === 'ask' && (
        <Popup
          title="계좌를 연결할까?"
          detail="연결하면 잔액을 매번 안 적어도 돼"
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
              <strong>
                <Won won={balance} />
              </strong>
            </p>
          </div>
        </Popup>
      )}
    </>
  )
}
