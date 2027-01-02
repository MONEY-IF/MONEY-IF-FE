import { useId, useState } from 'react'
import calendarIcon from '../../../assets/consult/calendar.svg'
import Dialog from '../../../components/dialog/Dialog'
import Calendar from '../Calendar'
import { changeAmount } from '../changeAmount'
import Chevron from '../Chevron'
import { TODAY } from '../consultMock'
import { addDays, monthDay } from '../dates'
import { dragSheet } from '../dragSheet'
import { transition } from '../transition'
import { IconButton, IconStrip } from './IconPicker'
import {
  isSame,
  MAX_AMOUNT,
  MAX_NAME,
  submitLabel,
  toDraft,
  toEntry,
  type PlanDraft,
  type PlanEntry,
} from './planDraft'
import {
  ALL_ICONS,
  COMMON_ICONS,
  planIconImage,
  type PlanIcon,
} from './planIcons'
import './PlanEditor.css'

type PlanEditorProps = {
  /** 고칠 일정. 없으면 새로 추가한다 */
  entry?: PlanEntry
  /**
   * 예정지출이면 true. 나가는 돈, 한 번만으로 정해진다.
   * 고칠 때 안 넘기면 날짜가 정해진 나가는 돈을 예정지출로 본다. 시안의 고치기가 고정지출, 고정 수입, 예정지출뿐이다
   */
  upcoming?: boolean
  /** 저장하는 동안 true. 두 번 저장되거나 닫히지 않게 막는다 */
  saving?: boolean
  onSave: (entry: PlanEntry) => void
  /** 고칠 때만 쓴다 */
  onDelete?: () => void
  onClose: () => void
}

/** 수입·지출과 예정지출을 추가하거나 고치는 시트 */
export default function PlanEditor({
  entry,
  upcoming = entry !== undefined &&
    entry.direction === 'out' &&
    'date' in entry,
  saving = false,
  onSave,
  onDelete,
  onClose,
}: PlanEditorProps) {
  const id = useId()
  const [draft, setDraft] = useState<PlanDraft>(
    entry
      ? toDraft(entry)
      : {
          direction: 'out',
          icon: null,
          name: '',
          amount: null,
          monthly: !upcoming,
          day: null,
          date: null,
        },
  )
  /** 시트 안에서 열어 둔 화면. 고르는 중인 값은 정하기를 눌러야 들어간다 */
  const [picking, setPicking] = useState<
    | { view: 'icon'; icon: PlanIcon | null }
    | { view: 'day'; day: number }
    | { view: 'date'; date: string }
    | null
  >(null)

  const set = (change: Partial<PlanDraft>) =>
    setDraft((old) => ({ ...old, ...change }))
  const open = (next: NonNullable<typeof picking>) =>
    transition('sheet', () => setPicking(next))

  // 폼으로 돌아오면 눌렀던 칸으로 포커스를 돌려준다
  const back = (change: Partial<PlanDraft> = {}) => {
    const opener = picking?.view === 'icon' ? 'icon' : 'date'
    transition('sheet', () => {
      set(change)
      setPicking(null)
      queueMicrotask(() => document.getElementById(`${id}-${opener}`)?.focus())
    })
  }

  const { direction, icon, name, amount, monthly, day, date } = draft
  const isIncome = direction === 'in'
  const tooBig = amount !== null && amount > MAX_AMOUNT
  const result = toEntry(draft)
  const unchanged = entry && result && isSame(entry, result)

  const kindName = upcoming ? '예정지출' : isIncome ? '고정 수입' : '고정지출'
  const title =
    picking?.view === 'icon'
      ? '아이콘 고르기'
      : picking
        ? '날짜 고르기'
        : entry
          ? `${kindName} 고치기`
          : upcoming
            ? '예정지출 추가'
            : '수입, 지출 추가'
  const whenText = monthly ? day && `${day}일` : date && monthDay(date)

  return (
    <div
      className="plan-drag"
      onPointerDown={(e) =>
        dragSheet(
          e,
          '.common-dialog__title',
          saving || picking ? undefined : onClose,
        )
      }
    >
      <Dialog
        open
        variant="sheet"
        title={title}
        showClose
        closeOnBackdrop
        closeOnEscape={!saving}
        onClose={() => {
          if (saving) return
          if (picking) back()
          else onClose()
        }}
      >
        {picking?.view === 'icon' ? (
          <div className="plan-editor" key="icon">
            <div className="plan-icons plan-icons--all">
              <div className="plan-tabs plan-tabs--small">
                <button
                  type="button"
                  aria-pressed={false}
                  onClick={() => back()}
                >
                  자주 써요
                </button>
                <button type="button" aria-pressed>
                  전체보기
                </button>
              </div>
              <span className="plan-icons__count">{ALL_ICONS.length}개</span>
              <div className="plan-icons__grid">
                {ALL_ICONS.map((option) => (
                  <IconButton
                    key={option}
                    icon={option}
                    selected={option === picking.icon}
                    onSelect={(next) =>
                      setPicking({ view: 'icon', icon: next })
                    }
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              className="plan-submit"
              disabled={!picking.icon}
              onClick={() => back({ icon: picking.icon })}
            >
              이 아이콘으로 할래
            </button>
          </div>
        ) : picking ? (
          <div className="plan-editor plan-editor--date" key="date">
            <div className="plan-question">
              <button type="button" aria-label="뒤로" onClick={() => back()}>
                <Chevron />
              </button>
              <h3>{isIncome ? '며칠에 들어와?' : '며칠에 쓸 거야?'}</h3>
            </div>
            {picking.view === 'date' ? (
              <Calendar
                value={picking.date}
                min={addDays(TODAY, 1)}
                onChange={(next) => setPicking({ view: 'date', date: next })}
              />
            ) : (
              <>
                <div className="consult-calendar consult-calendar__days">
                  {Array.from({ length: 31 }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`${i + 1}일`}
                      aria-pressed={picking.day === i + 1}
                      onClick={() => setPicking({ view: 'day', day: i + 1 })}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <p className="plan-note">
                  그날이 없는 달에는 마지막 날로 계산할게
                </p>
              </>
            )}
            <button
              type="button"
              className="plan-submit"
              onClick={() =>
                back(
                  picking.view === 'date'
                    ? { date: picking.date }
                    : { day: picking.day },
                )
              }
            >
              {picking.view === 'date'
                ? monthDay(picking.date)
                : `매달 ${picking.day}일`}
              로 정하기
            </button>
          </div>
        ) : (
          <form
            className="plan-editor"
            key="form"
            onSubmit={(e) => {
              e.preventDefault()
              if (result && !unchanged && !saving) onSave(result)
            }}
          >
            {!entry && !upcoming && (
              <div className="plan-tabs">
                <button
                  type="button"
                  aria-pressed={!isIncome}
                  disabled={saving}
                  onClick={() => set({ direction: 'out' })}
                >
                  나가는 돈
                </button>
                <button
                  type="button"
                  aria-pressed={isIncome}
                  disabled={saving}
                  onClick={() => set({ direction: 'in' })}
                >
                  들어오는 돈
                </button>
              </div>
            )}
            <div className="plan-name">
              <span>아이콘</span>
              <label htmlFor={`${id}-name`}>이름</label>
              {name.length >= MAX_NAME && (
                <em role="status">
                  {name.length}/{MAX_NAME}
                </em>
              )}
              <button
                id={`${id}-icon`}
                type="button"
                className="plan-name__icon"
                data-empty={!icon || undefined}
                aria-label="아이콘 고르기"
                disabled={saving}
                onClick={() => open({ view: 'icon', icon })}
              >
                {icon ? (
                  <img src={planIconImage(icon)} alt="" />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                    <path
                      d="M9 2V16M2 9H16"
                      stroke="#8b5e3c"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>
              <input
                id={`${id}-name`}
                className="plan-field"
                type="text"
                autoComplete="off"
                maxLength={MAX_NAME}
                placeholder={
                  isIncome || upcoming ? undefined : '월세, 구독처럼 적어 줘'
                }
                readOnly={saving}
                value={name}
                onChange={(e) => set({ name: e.target.value })}
              />
            </div>
            <div className="plan-icons">
              <div className="plan-tabs plan-tabs--small">
                <button type="button" aria-pressed>
                  자주 써요
                </button>
                <button
                  type="button"
                  aria-pressed={false}
                  disabled={saving}
                  onClick={() => open({ view: 'icon', icon })}
                >
                  전체보기
                </button>
              </div>
              <IconStrip
                key={direction}
                icons={COMMON_ICONS[upcoming ? 'upcoming' : direction]}
                value={icon}
                onChange={(next) => !saving && set({ icon: next })}
              />
            </div>
            <div className="plan-row">
              <label htmlFor={`${id}-amount`}>금액</label>
              {tooBig && <em role="alert">너무 큰 금액이야</em>}
              <span className="plan-field" data-error={tooBig || undefined}>
                <input
                  id={`${id}-amount`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="얼마야?"
                  aria-invalid={tooBig || undefined}
                  readOnly={saving}
                  // 글자 폭만큼만 차지해서 '원'이 숫자 바로 뒤에 붙는다
                  size={amount === null ? undefined : 1}
                  value={amount?.toLocaleString('ko-KR') ?? ''}
                  onChange={(e) =>
                    changeAmount(e.target, 12, (amount) => set({ amount }))
                  }
                />
                {amount !== null && '원'}
              </span>
            </div>
            <div className="plan-row">
              <span id={`${id}-when`}>날짜</span>
              <div className="plan-when">
                {!upcoming && (
                  <div className="plan-tabs plan-tabs--when">
                    <button
                      type="button"
                      aria-pressed={monthly}
                      disabled={saving}
                      onClick={() => set({ monthly: true })}
                    >
                      매달
                    </button>
                    <button
                      type="button"
                      aria-pressed={!monthly}
                      disabled={saving}
                      onClick={() => set({ monthly: false })}
                    >
                      한 번만
                    </button>
                  </div>
                )}
                <button
                  id={`${id}-date`}
                  type="button"
                  className="plan-field"
                  aria-describedby={`${id}-when`}
                  data-empty={!whenText || undefined}
                  disabled={saving}
                  onClick={() =>
                    open(
                      monthly
                        ? { view: 'day', day: day ?? Number(TODAY.slice(8)) }
                        : { view: 'date', date: date ?? addDays(TODAY, 1) },
                    )
                  }
                >
                  {whenText || '며칠?'}
                  <img src={calendarIcon} alt="" />
                </button>
              </div>
            </div>
            <div className="plan-actions">
              {entry && onDelete && (
                <button
                  type="button"
                  className="plan-delete"
                  disabled={saving}
                  onClick={onDelete}
                >
                  지우기
                </button>
              )}
              <button
                type="submit"
                className="plan-submit"
                data-saving={saving || undefined}
                aria-busy={saving || undefined}
                disabled={!result || !!unchanged || saving}
              >
                {saving ? (
                  <>
                    저장하는 중
                    <i aria-hidden="true">
                      <b />
                      <b />
                      <b />
                    </i>
                  </>
                ) : unchanged ? (
                  '아직 바꾼 게 없어'
                ) : (
                  submitLabel(
                    draft,
                    entry ? 'edit' : upcoming ? 'upcoming' : 'add',
                  )
                )}
              </button>
            </div>
            {upcoming && (
              <p className="plan-note">날짜가 되면 계산에 넣어 줄게</p>
            )}
          </form>
        )}
      </Dialog>
    </div>
  )
}
