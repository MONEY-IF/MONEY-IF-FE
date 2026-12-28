import { useEffect, useId, useRef, type ReactNode } from 'react'
import closeIcon from './close.svg'
import './Dialog.css'

type DialogProps = {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  variant?: 'center' | 'sheet'
  showClose?: boolean
  className?: string
}

/** 표시 여부와 닫기는 호출 화면에서 관리한다. */
export default function Dialog({
  open,
  title,
  children,
  onClose,
  closeOnBackdrop = false,
  closeOnEscape = true,
  variant = 'center',
  showClose = false,
  className = '',
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`common-dialog common-dialog--${variant} ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        if (closeOnEscape) onClose()
      }}
      onClick={(event) => {
        if (!closeOnBackdrop || event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          onClose()
      }}
    >
      <div className="common-dialog__content">
        <h2 id={titleId} className="common-dialog__title">
          {title}
        </h2>
        {showClose && (
          <button
            type="button"
            className="common-dialog__close"
            onClick={onClose}
            aria-label="닫기"
          >
            <img src={closeIcon} alt="" />
          </button>
        )}
        {children}
      </div>
    </dialog>
  )
}
