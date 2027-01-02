import { useRef, useState } from 'react'
import Button from '../../components/common/Button'
import { toast } from '../../components/toast/toast'
import Chevron from '../consult/Chevron'
import { formatWon } from '../consult/formatWon'
import PlanEditor from '../consult/plan/PlanEditor'
import type { PlanEntry } from '../consult/plan/planDraft'
import { planIconImage } from '../consult/plan/planIcons'
import Popup from '../consult/Popup'
import { transition } from '../consult/transition'
import {
  fixedExpensesOf,
  incomesOf,
  monthlyTotal,
  withObject,
} from './financeItems'
import type { FinanceItem } from './financeMock'
import FinanceScreen from './FinanceScreen'
import { whenText } from './whenText'

type FixedPageProps = {
  items: FinanceItem[]
  onChange: (items: FinanceItem[]) => void
  onBack: () => void
}

/** 고정 수입과 지출. 매달 반복되는 돈을 추가하고 고치고 지운다 */
function FixedPage({ items, onChange, onBack }: FixedPageProps) {
  /** 시트에서 적는 중인 것. add면 새로 추가한다 */
  const [writing, setWriting] = useState<FinanceItem | 'add' | null>(null)
  const [deleting, setDeleting] = useState<FinanceItem | null>(null)
  /** 방금 추가하거나 고친 줄. 바탕을 칠해서 알려준다 */
  const [changedId, setChangedId] = useState<number | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const editing = writing === 'add' ? undefined : (writing ?? undefined)

  const save = (entry: PlanEntry) => {
    const id = editing?.id ?? Math.max(0, ...items.map((item) => item.id)) + 1
    const saved = { ...entry, id }
    transition('sheet', () => {
      onChange(
        editing
          ? items.map((item) => (item.id === id ? saved : item))
          : [...items, saved],
      )
      setChangedId(id)
      setWriting(null)
    })
    if (editing)
      toast.done(
        `${withObject(entry.name)} ${formatWon(entry.amount)}으로 바꿨어`,
      )
  }

  // 지우기를 누른 시트는 이미 닫혀서 포커스가 돌아갈 곳이 없다. 늘 있는 추가 버튼으로 보낸다
  const closeDelete = () => {
    setDeleting(null)
    queueMicrotask(() => addButton.current?.focus())
  }

  const remove = ({ id, name }: FinanceItem) => {
    transition('sheet', () => {
      onChange(items.filter((item) => item.id !== id))
      closeDelete()
    })
    toast.done(`${withObject(name)} 지웠어`)
  }

  return (
    <FinanceScreen
      title="고정 수입과 지출"
      subtitle="매달 반복되는 수입과 지출이야"
      onBack={onBack}
    >
      {[
        { name: '고정 수입', empty: '고정 수입이', list: incomesOf(items) },
        { name: '고정지출', empty: '고정지출이', list: fixedExpensesOf(items) },
      ].map(({ name, empty, list }) => (
        <section key={name} className="finance-section">
          <h2>{name}</h2>
          <b data-empty={!list.length || undefined}>
            {list.length ? formatWon(monthlyTotal(list)) : '없음'}
          </b>
          {list.length ? (
            <ul className="finance-card">
              {list.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="finance-row"
                    data-changed={item.id === changedId || undefined}
                    onClick={() => setWriting(item)}
                  >
                    <img src={planIconImage(item.icon)} alt="" />
                    <span>
                      <strong>{item.name}</strong>
                      <small>{whenText(item)}</small>
                    </span>
                    <b>{formatWon(item.amount)}</b>
                    <Chevron />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="finance-card finance-card--empty">
              아직 {empty} 없어
            </p>
          )}
        </section>
      ))}
      <p className="finance-note">바꾸면 다음 상담부터 반영돼</p>

      <div className="finance-add">
        <Button ref={addButton} fullWidth onClick={() => setWriting('add')}>
          수입, 지출 추가
        </Button>
      </div>

      {writing && (
        <PlanEditor
          entry={editing}
          onSave={save}
          onDelete={() => {
            setWriting(null)
            setDeleting(editing!)
          }}
          onClose={() => transition('sheet', () => setWriting(null))}
        />
      )}
      {deleting && (
        <Popup
          title={`${withObject(deleting.name)} 지울까?`}
          detail="다음 상담부터 계산에서 빠져"
          onEscape={closeDelete}
          actions={(close) => (
            <>
              <Button
                className="finance-cancel"
                onClick={() => close(closeDelete)}
              >
                취소
              </Button>
              <Button
                className="finance-delete"
                onClick={() => close(() => remove(deleting))}
              >
                지우기
              </Button>
            </>
          )}
        />
      )}
    </FinanceScreen>
  )
}

export default FixedPage
