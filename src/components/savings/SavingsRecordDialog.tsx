import { useEffect, useRef, useState } from 'react'
import Dialog from '../dialog/Dialog'
import Button from '../common/Button'
import AmountDateInput from '../input/AmountDateInput'
import { isDateInRange, savingsDateRange } from '../../utils/input'
import { savingsAmountState, savingsProgress } from '../../utils/savings'
import acornMarker from '../../assets/home/acorn-marker.svg'
import { removeToast, toast } from '../toast/toast'
import './SavingsRecordDialog.css'

type SavingsRecordDialogProps = {
  open: boolean
  onClose: () => void
  periodStartDate: string
  periodEndDate: string
  today: string
  initialAmount?: string
  initialDate?: string
  savedAmount: number
  goalAmount: number | null
  onSave: (record: { amount: string; date: string }) => Promise<void>
  /** 같은 날짜와 금액의 기존 기록이 있는지 호출자가 조회한다. */
  checkDuplicate: (record: { amount: string; date: string }) => Promise<boolean>
  previewReward?: (record: {
    amount: string
    date: string
  }) => Promise<RewardPreview>
}

export type RewardPreview = {
  expectedRewardAcorn: number
  amountToNextReward: number | null
  achievementRateAfter: number | null
}

/** 홈에서 불러 쓰는 저축 기록 입력. 저장과 보상 계산은 호출 화면이 담당한다. */
export default function SavingsRecordDialog({
  open,
  onClose,
  periodStartDate,
  periodEndDate,
  today,
  initialAmount = '',
  initialDate = today,
  savedAmount,
  goalAmount,
  onSave,
  checkDuplicate,
  previewReward,
}: SavingsRecordDialogProps) {
  const failureToast = useRef<number | null>(null)
  const range = savingsDateRange(periodStartDate, periodEndDate, today)
  const [amount, setAmount] = useState(initialAmount)
  const [date, setDate] = useState(initialDate)
  const [lastQuickAmount, setLastQuickAmount] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDuplicate, setConfirmDuplicate] = useState(false)
  const numericAmount = Number(amount)
  const amountState = savingsAmountState(amount)
  const tooLarge = amountState === 'tooLarge'
  const validAmount = amountState === 'valid'
  const validDate = !!range && isDateInRange(date, range)
  const futureDate = !!date && date > today
  const [preview, setPreview] = useState<RewardPreview | null>(null)
  const [previewKey, setPreviewKey] = useState('')
  const currentKey = `${amount}:${date}`
  useEffect(() => {
    if (!open || !validAmount || !validDate || !previewReward) return
    let active = true
    const timer = window.setTimeout(() => {
      previewReward({ amount, date }).then(
        (value) => {
          if (active) {
            setPreview(value)
            setPreviewKey(currentKey)
          }
        },
        () => {
          if (active) {
            setPreview(null)
            setPreviewKey(currentKey)
          }
        },
      )
    }, 300)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [open, amount, date, validAmount, validDate, previewReward, currentKey])
  const currentPreview = previewKey === currentKey ? preview : null
  const progress =
    goalAmount && goalAmount > 0
      ? savingsProgress(
          savedAmount + (validAmount ? numericAmount : 0),
          goalAmount,
        )
      : null

  async function submit(confirmed = false) {
    if (!validAmount || !validDate || saving) return
    setSaving(true)
    try {
      if (!confirmed && (await checkDuplicate({ amount, date }))) {
        setConfirmDuplicate(true)
        return
      }
      await onSave({ amount, date })
      if (failureToast.current !== null) removeToast(failureToast.current)
      failureToast.current = null
      setAmount('')
    } catch {
      if (failureToast.current !== null) removeToast(failureToast.current)
      failureToast.current = toast.fail('저장을 못 했어. 다시 해볼까?')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title="저축 기록하기"
        variant="sheet"
        showClose={!saving}
        closeOnEscape={!saving}
        closeOnBackdrop={!saving}
        className="savings-record-dialog"
      >
        <div className="savings-record">
          <AmountDateInput
            amount={amount}
            onAmountChange={(value) => {
              setLastQuickAmount(null)
              setAmount(value)
            }}
            date={date}
            onDateChange={(value) => {
              setDate(value)
            }}
            minDate={range?.min}
            maxDate={range?.max}
            today={today}
            disabled={!range || saving}
          />
          <div className="savings-record__quick" aria-label="빠른 금액 선택">
            {[10000, 50000, 100000].map((value) => (
              <button
                key={value}
                type="button"
                className={lastQuickAmount === value ? 'is-recent' : undefined}
                disabled={saving || tooLarge}
                onClick={() => {
                  const next = (validAmount ? numericAmount : 0) + value
                  if (Number.isSafeInteger(next)) {
                    setAmount(String(next))
                    setLastQuickAmount(value)
                  }
                }}
              >
                +{value / 10000}만
              </button>
            ))}
            <button
              type="button"
              disabled={saving || !goalAmount || savedAmount >= goalAmount}
              onClick={() => {
                setLastQuickAmount(null)
                if (goalAmount)
                  setAmount(String(Math.max(0, goalAmount - savedAmount)))
              }}
            >
              목표 채우기
            </button>
          </div>
          {amountState === 'zero' ? (
            <div className="savings-record__zero" role="alert">
              <strong>0원은 기록할 수 없어</strong>
              <span>오늘 넣은 금액을 적어 줘</span>
            </div>
          ) : tooLarge ? (
            <div className="savings-record__zero" role="alert">
              <strong>너무 큰 금액이야</strong>
              <span>10억 원보다 적게 적어 줘</span>
            </div>
          ) : futureDate ? (
            <div className="savings-record__zero" role="alert">
              <strong>아직 오지 않은 날이야</strong>
              <span>오늘이나 지난 날을 골라 줘</span>
            </div>
          ) : (
            progress !== null && (
              <div className="savings-record__progress">
                <div>
                  <span>{validAmount ? '기록하면 이번 달' : '이번 달'}</span>
                  <strong>{progress}%</strong>
                </div>
                <div
                  className="savings-record__track"
                  role="progressbar"
                  aria-label="기록 후 목표 달성률"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(progress, 100)}
                >
                  <div
                    className="savings-record__projected"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                  <div
                    className="savings-record__current"
                    style={{
                      width: `${Math.min(Math.max((savedAmount / (goalAmount || 1)) * 100, 0), 100)}%`,
                    }}
                  />
                  <img
                    src={acornMarker}
                    alt=""
                    style={{ left: `clamp(15px, ${progress}%, 100% - 8px)` }}
                  />
                </div>
                {currentPreview &&
                  currentPreview.expectedRewardAcorn > 0 &&
                  currentPreview.achievementRateAfter !== null && (
                    <p className="savings-record__reward">
                      목표의{' '}
                      {Math.min(
                        100,
                        Math.floor(currentPreview.achievementRateAfter / 25) *
                          25,
                      )}
                      %를 채워서 도토리 {currentPreview.expectedRewardAcorn}개를
                      받을 수 있어
                    </p>
                  )}
                {currentPreview &&
                  currentPreview.expectedRewardAcorn === 0 &&
                  currentPreview.amountToNextReward !== null && (
                    <p className="savings-record__reward">
                      다음 도토리까지{' '}
                      {currentPreview.amountToNextReward.toLocaleString(
                        'ko-KR',
                      )}
                      원 남았어
                    </p>
                  )}
                {!currentPreview && amount === '' && (
                  <p className="savings-record__reward">
                    목표를 25% 채울 때마다 도토리를 받아
                  </p>
                )}
              </div>
            )
          )}
          {!range && <p role="alert">지금은 기록할 수 있는 기간이 없어.</p>}
          {range && !validDate && !futureDate && (
            <p role="alert">기록 가능한 기간 안에서 날짜를 골라 줘.</p>
          )}
          <button
            className="savings-record__submit"
            type="button"
            disabled={!validAmount || !validDate || saving}
            onClick={() => void submit()}
          >
            {saving
              ? '기록 중이야'
              : validAmount
                ? `${numericAmount.toLocaleString('ko-KR')}원 기록하기`
                : '금액을 골라 줘'}
          </button>
        </div>
      </Dialog>
      {confirmDuplicate && (
        <Dialog
          open
          title="똑같은 기록이 있어"
          onClose={() => setConfirmDuplicate(false)}
          closeOnBackdrop
        >
          <div className="savings-duplicate">
            <p>같은 날짜에 같은 금액을 기록했어. 한 번 더 기록할까?</p>
            <div className="savings-duplicate__actions">
              <Button
                variant="secondary"
                onClick={() => setConfirmDuplicate(false)}
              >
                돌아가기
              </Button>
              <Button
                onClick={() => {
                  setConfirmDuplicate(false)
                  void submit(true)
                }}
              >
                한 번 더 기록하기
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  )
}
