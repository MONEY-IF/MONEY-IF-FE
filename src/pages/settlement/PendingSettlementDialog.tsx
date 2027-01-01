import { useEffect, useRef } from 'react'
import Dialog from '../../components/dialog/Dialog'
import Button from '../../components/common/Button'
import './PendingSettlementDialog.css'

export type PendingSettlement = {
  /** 서버가 제공한 직전 기간의 표시 이름과 마지막 날짜. */
  periodLabel: string
  endDateLabel: string
  savedAmount: number
}

type Props = {
  open: boolean
  pending: PendingSettlement
  busy?: boolean
  onAddRecord: () => void
  onSettle: () => void
}

/** 정산은 호출자가 처리한다. 이 팝업은 서버 값을 표시하고 사용자 선택만 전달한다. */
export default function PendingSettlementDialog({
  open,
  pending,
  busy = false,
  onAddRecord,
  onSettle,
}: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (open) headingRef.current?.focus()
  }, [open])

  return (
    <Dialog
      open={open}
      title="이번 달 저축 마감"
      onClose={() => {}}
      closeOnEscape={false}
    >
      <div className="pending-settlement">
        <div className="pending-settlement__board">
          <div className="pending-settlement__paper">
            <span>{pending.periodLabel}에 모은 돈</span>
            <strong>{pending.savedAmount.toLocaleString('ko-KR')}원</strong>
          </div>
        </div>
        <h3 ref={headingRef} tabIndex={-1}>
          빠진 저축 기록은 없어?
        </h3>
        <p>
          {pending.endDateLabel}까지 넣은 돈이 더 있으면 먼저 기록해 줘
          <br />
          정산이 완료되면 수정할 수 없어
        </p>
        <Button
          className="pending-settlement__submit"
          fullWidth
          loading={busy}
          onClick={onSettle}
        >
          추가 기록 없이 정산하기
        </Button>
        <button
          className="pending-settlement__add"
          type="button"
          disabled={busy}
          onClick={onAddRecord}
        >
          빠진 기록 추가하기
        </button>
      </div>
    </Dialog>
  )
}
