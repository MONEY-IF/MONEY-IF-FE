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
  focusTitle?: boolean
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
  focusTitle = false,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const programmaticCloses = useRef(0)
  const pointerStartedOutside = useRef(false)
  const titleId = useId()

  function closeDialog(dialog: HTMLDialogElement) {
    if (!dialog.open) return
    programmaticCloses.current += 1
    dialog.close()
    if (!document.querySelector('.common-dialog[open]'))
      document.documentElement.removeAttribute('data-dialog-scrollbar')
  }

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      if (!document.querySelector('.common-dialog[open]')) {
        document.documentElement.toggleAttribute(
          'data-dialog-scrollbar',
          window.innerWidth > document.documentElement.clientWidth,
        )
      }
      dialog.showModal()
    }
    if (!open && dialog.open) closeDialog(dialog)
    return () => {
      closeDialog(dialog)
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
      onClose={(event) => {
        if (programmaticCloses.current > 0) {
          programmaticCloses.current -= 1
          return
        }
        if (!open) return
        // 브라우저가 닫기를 허용하지 않은 팝업을 자체적으로 닫으면 다시 연다.
        if (!closeOnEscape) event.currentTarget.showModal()
        else onClose()
      }}
      onPointerDown={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        pointerStartedOutside.current =
          event.target === event.currentTarget &&
          (event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom)
      }}
      onPointerCancel={() => {
        pointerStartedOutside.current = false
      }}
      onClick={(event) => {
        const startedOutside = pointerStartedOutside.current
        pointerStartedOutside.current = false
        if (
          !closeOnBackdrop ||
          !startedOutside ||
          event.target !== event.currentTarget
        )
          return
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
        <h2
          id={titleId}
          className="common-dialog__title"
          tabIndex={focusTitle ? -1 : undefined}
          autoFocus={focusTitle}
        >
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
