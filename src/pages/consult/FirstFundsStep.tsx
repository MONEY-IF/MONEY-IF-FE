import { useContext, useEffect, useRef, useState } from 'react'
import wallet from '../../assets/consult/wallet.svg'
import Button from '../../components/common/Button'
import Bubble from './Bubble'
import type { Plan } from './consultMock'
import { Guide, Levels } from './FirstGuide'
import { formatWon } from './formatWon'
import MoneySheet from './MoneySheet'
import { fromPlan, toPlan } from './plan/planDraft'
import PlanEditor from './plan/PlanEditor'
import PlanList, { type Writable } from './PlanList'
import PlanSheet from './PlanSheet'
import { SideContext } from './sideContext'
import SidePart, { SideSay } from './SidePart'
import { transition } from './transition'

type FirstFundsStepProps = {
  /** 아직 안 적었으면 null */
  balance: number | null
  keep: number
  plans: Plan[]
  onChangeBalance: (balance: number) => void
  onChangeKeep: (keep: number) => void
  /** at이 있으면 그 자리의 일정을 고친다 */
  onWritePlan: (plan: Plan, at?: number) => void
  onJudge: () => void
}

/** 첫 판정의 판정 재료. 비어 있는 줄을 하나씩 적는다 */
export default function FirstFundsStep({
  balance,
  keep,
  plans,
  onChangeBalance,
  onChangeKeep,
  onWritePlan,
  onJudge,
}: FirstFundsStepProps) {
  const side = !!useContext(SideContext)
  const [writing, setWriting] = useState<{
    what: Writable | 'balance' | 'add'
    at?: number
  } | null>(null)
  const openerRef = useRef<Element>(null)
  const write = (what: Writable | 'balance' | 'add', at?: number) => {
    openerRef.current = document.activeElement
    setWriting({ what, at })
  }
  // 다 적거나 닫으면 누르고 들어갔던 버튼으로 초점을 돌려준다
  useEffect(() => {
    if (!writing && openerRef.current instanceof HTMLElement)
      openerRef.current.focus()
  }, [writing])
  /** 방금 추가한 일정 */
  const [added, setAdded] = useState<Plan | null>(null)
  const what = writing?.what
  /** 고치는 중인 일정 */
  const plan = plans[writing?.at ?? -1]
  const close = () => setWriting(null)
  const savePlan = (changed: Plan) => {
    setAdded(null)
    onWritePlan(changed, writing?.at)
  }
  /** 수입·지출 추가 시트에서 적은 것은 같은 시트에서 고친다 */
  const inEditor = what === 'add' || what === 'trip' || !!plan?.icon
  const has = (kind: Plan['kind']) => plans.some((p) => p.kind === kind)
  /** 나갈 돈과 마지노선은 없을 수도 있어서 안 적어도 된다 */
  const ready = balance !== null && has('income') && has('living')

  return (
    <>
      <Bubble>
        {added
          ? `${added.name}도 계산에 넣었어!`
          : ready
            ? '다 적었어! 이제 바로 계산할 수 있어'
            : '처음 한 번만 적으면, 다음부터는 잔액만 확인하면 돼'}
      </Bubble>

      <section className="consult-card consult-balance">
        <img src={wallet} alt="" />
        <div>
          <span>지금 통장 잔액</span>
          <strong>
            {balance === null ? '얼마 있어?' : formatWon(balance)}
          </strong>
        </div>
        <button
          type="button"
          className={`consult-pill ${balance === null ? 'consult-pill--fill' : ''}`}
          onClick={() => write('balance')}
        >
          {balance === null ? '적기' : '수정'}
        </button>
      </section>

      <section className="consult-card consult-plans">
        <h2 className="consult-card__title">계산에 쓰는 일정</h2>
        <PlanList plans={plans} keep={keep} added={added} onWrite={write} />
        {has('income') && (
          <button
            type="button"
            className="consult-add"
            onClick={() => write('add')}
          >
            + 수입·지출 추가
          </button>
        )}
      </section>

      <div className="consult-actions consult-bottom">
        <Button
          disabled={!ready}
          onClick={() => {
            close()
            onJudge()
          }}
        >
          판정하기
        </Button>
      </div>

      {side && !writing && (
        <SidePart tag="첫 소비 상담">
          <Guide now={1} />
          <h3 className="consult-side__title">결과는 이렇게 나와</h3>
          <Levels />
        </SidePart>
      )}

      {what === 'balance' && (
        <MoneySheet
          tag="통장 잔액"
          value={balance}
          onSave={onChangeBalance}
          onClose={close}
        >
          <SideSay>
            지금 바로 쓸 수 있는 돈만
            <br />
            적금은 빼고 적어 줘
          </SideSay>
          <SideSay>
            잔액이 바뀌면
            <br />
            언제든 고칠 수 있어
          </SideSay>
        </MoneySheet>
      )}
      {inEditor && (
        <PlanEditor
          // PC는 적는 중에도 다른 줄을 누를 수 있다
          key={`${what}${writing?.at}`}
          side={side}
          entry={fromPlan(plan)}
          onSave={(entry) => {
            const changed = toPlan(entry)
            transition('close', () => {
              savePlan(changed)
              if (!plan) setAdded(changed)
              close()
            })
          }}
          onClose={() => transition('close', close)}
        />
      )}
      {what === 'income' && !inEditor && (
        <PlanSheet
          key={writing?.at}
          income={plan}
          plans={plans}
          onSave={savePlan}
          onClose={close}
        />
      )}
      {what === 'living' && (
        <MoneySheet
          tag="하루 생활비"
          value={plan ? Math.abs(plan.amount) : null}
          onSave={(amount) =>
            savePlan({
              kind: 'living',
              name: '생활비',
              when: '매일',
              amount: -amount,
            })
          }
          onClose={close}
        />
      )}
      {what === 'keep' && (
        <MoneySheet
          tag="마지노선"
          value={keep || null}
          onSave={onChangeKeep}
          onClose={close}
        />
      )}
    </>
  )
}
