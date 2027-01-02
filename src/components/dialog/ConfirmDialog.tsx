import type { ReactNode } from 'react'
import Button from '../common/Button'
import Dialog from './Dialog'
import './ConfirmDialog.css'

type ConfirmDialogProps = {
  open: boolean
  title: string
  detail: string
  /** 진한 버튼 */
  confirm: ReactNode
  onConfirm: () => void
  /** 왼쪽의 연한 버튼 */
  cancel: string
  /** 연한 버튼이나 Esc를 눌렀을 때 */
  onCancel: () => void
}

/** 제목, 한 줄 설명, 버튼 두 개가 있는 가운데 팝업 */
export default function ConfirmDialog({
  open,
  title,
  detail,
  confirm,
  onConfirm,
  cancel,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} title={title} onClose={onCancel}>
      <div className="confirm-dialog">
        <p>{detail}</p>
        <div className="confirm-dialog__actions">
          <Button className="confirm-dialog__cancel" onClick={onCancel}>
            {cancel}
          </Button>
          <Button className="confirm-dialog__confirm" onClick={onConfirm}>
            {confirm}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
