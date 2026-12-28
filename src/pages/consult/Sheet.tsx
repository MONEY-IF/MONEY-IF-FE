import { useEffect, useRef, type ReactNode } from 'react'
import Button from '../../components/common/Button'

type SheetProps = {
  /** 왼쪽 위 이름표 */
  tag: string
  title: string
  subtitle?: string
  /** 있으면 제목 앞에 뒤로 버튼을 두고, 없으면 오른쪽에 닫기 버튼을 둔다 */
  onBack?: () => void
  onClose: () => void
  children: ReactNode
}

/** 아래에서 올라오는 시트. PC에서는 가운데 팝업. 공통 팝업(#4)이 나오면 바꾼다 */
export default function Sheet({
  tag,
  title,
  subtitle,
  onBack,
  onClose,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)

  // close()로 닫아야 시트를 연 버튼으로 포커스가 돌아간다
  const close = () => ref.current?.close()

  // showModal이 포커스 가두기, Esc 닫기, 뒤 화면 막기를 해준다
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="consult-sheet"
      aria-label={title}
      onClose={onClose}
      // 안쪽은 전부 자식이 덮고 있어서, dialog 자신이 눌리면 바깥을 누른 것이다
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <strong className="consult-sheet__tag">{tag}</strong>
      <div className="consult-sheet__panel">
        <header>
          {onBack && (
            <button type="button" aria-label="뒤로" onClick={onBack}>
              <svg width="10" height="17" viewBox="0 0 10 17" fill="none">
                <path
                  d="M8.5 1.5L1.5 8.5L8.5 15.5"
                  stroke="#4a3024"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {!onBack && (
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
        <Button fullWidth className="consult-sheet__ok" onClick={close}>
          알겠어
        </Button>
      </div>
    </dialog>
  )
}
