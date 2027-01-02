import { useEffect, useRef, useState, type ReactNode } from 'react'
import Button from '../../components/common/Button'
import BackButton from '../../components/screen/BackButton'
import { dragSheet } from './dragSheet'

type SheetProps = {
  /** 왼쪽 위 이름표 */
  tag: string
  /** 없으면 이름표만 보인다 */
  title?: string
  subtitle?: string
  /** 있으면 제목 앞에 뒤로 버튼을 둔다 */
  onBack?: () => void
  /** 오른쪽 닫기 버튼을 뺀다 */
  hideClose?: boolean
  /** 아래 버튼. 없으면 닫는 '알겠어'. close를 부르면 시트가 내려가며 닫힌다 */
  footer?: (close: () => void) => ReactNode
  /** true가 되면 스스로 내려간다 */
  leaving?: boolean
  /** 다 내려간 다음에 불린다 */
  onClose: () => void
  children: ReactNode
}

/** 아래에서 올라오는 시트. PC에서는 가운데 팝업. 공통 팝업(#4)이 나오면 바꾼다 */
export default function Sheet({
  tag,
  title,
  subtitle,
  onBack,
  hideClose,
  footer,
  leaving = false,
  onClose,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  // 내려가는 애니메이션이 끝나면 진짜로 닫는다
  const [closed, setClosed] = useState(false)
  const closing = closed || leaving
  const close = () => setClosed(true)

  // showModal이 포커스 가두기, Esc 닫기, 뒤 화면 막기를 해준다
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  // 열리거나 내용이 바뀌면 화면 읽기 프로그램이 제목부터 읽게 한다
  useEffect(() => {
    titleRef.current?.focus()
  }, [title])

  return (
    <dialog
      ref={ref}
      className="consult-sheet"
      aria-label={title ?? tag}
      data-closing={closing || undefined}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onAnimationEnd={(e) => {
        // 안쪽 요소나 뒤 배경의 애니메이션은 무시한다.
        // dialog의 close()로 닫아야 시트를 연 버튼으로 포커스가 돌아간다
        if (closing && e.target === ref.current && !e.pseudoElement)
          ref.current.close()
      }}
      onPointerDown={(e) =>
        dragSheet(e, '.consult-sheet__tag, .consult-sheet header', close)
      }
      // 안쪽은 전부 자식이 덮고 있어서, dialog 자신이 눌리면 바깥을 누른 것이다
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <strong className="consult-sheet__tag">{tag}</strong>
      <div className="consult-sheet__panel">
        <header>
          {onBack && <BackButton onClick={onBack} />}
          <div>
            {title && (
              <h2 ref={titleRef} tabIndex={-1}>
                {title}
              </h2>
            )}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {!hideClose && (
            <button type="button" aria-label="닫기" onClick={close}>
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path
                  d="M1.5 1.5L13.5 13.5M13.5 1.5L1.5 13.5"
                  stroke="#8b6a55"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </header>
        {children}
        {footer?.(close) ?? (
          <Button fullWidth className="consult-sheet__ok" onClick={close}>
            알겠어
          </Button>
        )}
      </div>
    </dialog>
  )
}
