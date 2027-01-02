import { useRef, useState } from 'react'
import Button from '../../components/common/Button'
import { toast } from '../../components/toast/toast'
import { useWide } from '../../hooks/useWide'
import Chevron from '../consult/Chevron'
import { formatWon } from '../consult/formatWon'
import { moaImage } from '../consult/moaImages'
import PlanEditor from '../consult/plan/PlanEditor'
import type { PlanEntry } from '../consult/plan/planDraft'
import { planIconImage } from '../consult/plan/planIcons'
import Popup from '../consult/Popup'
import Sheet from '../consult/Sheet'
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

/** PC의 지우기 창에만 나온다. 그림이 없으면 글자만 보인다 */
const sadMoa = moaImage('popup-delete')

type FixedPageProps = {
  items: FinanceItem[]
  onChange: (items: FinanceItem[]) => void
  onBack: () => void
}

/** 고정 수입과 지출. 매달 반복되는 돈을 추가하고 고치고 지운다. PC에서는 창이다 */
function FixedPage({ items, onChange, onBack }: FixedPageProps) {
  const wide = useWide()
  /** 시트에서 적는 중인 것. add면 새로 추가한다 */
  const [writing, setWriting] = useState<FinanceItem | 'add' | null>(null)
  const [deleting, setDeleting] = useState<FinanceItem | null>(null)
  /** 방금 추가하거나 고친 줄. 바탕을 칠해서 알려준다 */
  const [changedId, setChangedId] = useState<number | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  /** 적는 창을 연 버튼 */
  const [opener, setOpener] = useState<HTMLElement | null>(null)
  const editing = writing === 'add' ? undefined : (writing ?? undefined)

  // PC에서는 목록 창이 그대로 적는 창으로 바뀌었다가 돌아온다
  const closing = wide ? 'sheet' : 'close'
  const write = (next: FinanceItem | 'add') => {
    setOpener(document.activeElement as HTMLElement)
    if (wide) transition('sheet', () => setWriting(next))
    else setWriting(next)
  }

  // 목록도 창이면 포커스가 저절로 돌아오지 않아서 눌렀던 곳으로 보낸다
  const closeWriting = () => {
    setWriting(null)
    queueMicrotask(() => opener?.focus())
  }

  const save = (entry: PlanEntry) => {
    const id = editing?.id ?? Math.max(0, ...items.map((item) => item.id)) + 1
    const saved = { ...entry, id }
    transition(closing, () => {
      onChange(
        editing
          ? items.map((item) => (item.id === id ? saved : item))
          : [...items, saved],
      )
      setChangedId(id)
      closeWriting()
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
    transition('close', () => {
      onChange(items.filter((item) => item.id !== id))
      closeDelete()
    })
    toast.done(`${withObject(name)} 지웠어`)
  }

  const sections = [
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
                onClick={() => write(item)}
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
        <p className="finance-card finance-card--empty">아직 {empty} 없어</p>
      )}
    </section>
  ))

  const addButtonBox = (
    <div className="finance-add">
      <Button ref={addButton} fullWidth onClick={() => write('add')}>
        수입, 지출 추가
      </Button>
    </div>
  )

  const dialogs = (
    <>
      {writing && (
        <PlanEditor
          entry={editing}
          onSave={save}
          onDelete={() =>
            transition('close', () => {
              setWriting(null)
              setDeleting(editing!)
            })
          }
          onClose={() => transition(closing, closeWriting)}
        />
      )}
      {deleting && (
        <Popup
          icon={wide && sadMoa && <img src={sadMoa} width="103" alt="" />}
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
    </>
  )

  if (wide)
    return (
      <div
        className="finance-window"
        // 적거나 지우는 창이 떠 있는 동안에는 뒤에 숨어 있는다
        data-behind={!!(writing || deleting) || undefined}
      >
        <Sheet
          tag="고정 수입과 지출"
          footer={() => addButtonBox}
          onClose={onBack}
        >
          {sections}
        </Sheet>
        {dialogs}
      </div>
    )

  return (
    <FinanceScreen
      title="고정 수입과 지출"
      subtitle="매달 반복되는 수입과 지출이야"
      onBack={onBack}
    >
      {sections}
      <p className="finance-note">바꾸면 다음 상담부터 반영돼</p>
      {addButtonBox}
      {dialogs}
    </FinanceScreen>
  )
}

export default FixedPage
