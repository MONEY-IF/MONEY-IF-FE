import { useState } from 'react'
import Dialog from '../dialog/Dialog'
import { savingsProgress } from '../../utils/savings'
import acornMarker from '../../assets/home/acorn-marker.svg'
import confetti from './confetti.svg'
import './SavingsCompleteDialog.css'

export type SavingsResult = {
  savedAmount: number
  goalAmount: number
  /** 서버가 실제로 지급한 보상. 미지급이면 0 */
  rewardedAcorns: number
}

type Props = {
  result: SavingsResult | null
  onClose: () => void
  onUndo: () => Promise<void>
}

/** 성공 응답을 받은 뒤에만 열고, 취소 실패 시 결과를 유지한다. */
export default function SavingsCompleteDialog({
  result,
  onClose,
  onUndo,
}: Props) {
  const [undoing, setUndoing] = useState(false)
  const [error, setError] = useState('')
  const percent =
    result && result.goalAmount > 0
      ? savingsProgress(result.savedAmount, result.goalAmount)
      : 0
  const achieved = percent >= 100
  const remaining = result
    ? Math.max(0, result.goalAmount - result.savedAmount)
    : 0

  async function undo() {
    if (undoing) return
    setUndoing(true)
    setError('')
    try {
      await onUndo()
    } catch {
      setError('기록을 취소하지 못했어. 다시 시도해 줘.')
    } finally {
      setUndoing(false)
    }
  }

  return (
    <Dialog
      open={!!result}
      title={achieved ? '이번 달 목표 달성!' : '저축을 기록했어!'}
      onClose={onClose}
      closeOnEscape={!undoing}
      className="savings-complete-dialog"
    >
      {result && (
        <div className="savings-complete">
          {achieved && (
            <img className="savings-complete__confetti" src={confetti} alt="" />
          )}
          <p>
            {achieved
              ? `목표 ${result.goalAmount.toLocaleString('ko-KR')}원을 다 모았어`
              : `${remaining.toLocaleString('ko-KR')}원만 더 모으면 목표 달성이야`}
          </p>
          {!achieved && (
            <div className="savings-complete__progress">
              <div
                className="savings-complete__track"
                role="progressbar"
                aria-label="목표 달성률"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(percent, 100)}
              >
                <div style={{ width: `${Math.min(percent, 100)}%` }} />
                <img
                  src={acornMarker}
                  alt=""
                  style={{ left: `clamp(15px, ${percent}%, 100% - 8px)` }}
                />
              </div>
              <strong>{percent}%</strong>
            </div>
          )}
          {result.rewardedAcorns > 0 && (
            <div className="savings-complete__reward">
              도토리 +{result.rewardedAcorns}
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          <button
            type="button"
            className="savings-complete__confirm"
            onClick={onClose}
            disabled={undoing}
          >
            좋아!
          </button>
          <button
            type="button"
            className="savings-complete__undo"
            onClick={undo}
            disabled={undoing}
          >
            {undoing ? '취소 중이야' : '방금 기록 취소'}
          </button>
        </div>
      )}
    </Dialog>
  )
}
