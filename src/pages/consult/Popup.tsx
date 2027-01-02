import { useEffect, useRef, useState, type ReactNode } from 'react'

type PopupProps = {
  icon?: ReactNode
  title: string
  detail?: ReactNode
  /** 제목과 버튼 사이에 넣을 내용 */
  children?: ReactNode
  /** close를 부르면 팝업이 사라진 다음 넘긴 일을 한다 */
  actions: (close: (then: () => void) => void) => ReactNode
  /** 두 버튼의 너비를 같게 한다 */
  even?: boolean
  /** Esc를 눌렀을 때 */
  onEscape: () => void
}

/** 가운데 팝업. 바깥을 눌러도 닫히지 않는다. 공통 팝업(#4)이 나오면 바꾼다 */
export default function Popup({
  icon,
  title,
  detail,
  children,
  actions,
  even,
  onEscape,
}: PopupProps) {
  const ref = useRef<HTMLDialogElement>(null)
  // 값이 있으면 사라지는 중. 다 사라지면 실행한다
  const [then, setThen] = useState<{ run: () => void } | null>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="consult-popup"
      aria-label={title}
      data-even={even || undefined}
      data-closing={!!then || undefined}
      onClose={() => (then?.run ?? onEscape)()}
      onCancel={(e) => {
        e.preventDefault()
        setThen({ run: onEscape })
      }}
      onAnimationEnd={(e) => {
        if (then && e.target === ref.current && !e.pseudoElement)
          ref.current.close()
      }}
    >
      {icon}
      <h2>{title}</h2>
      {detail && <p>{detail}</p>}
      {children}
      <div className="consult-popup__actions">
        {actions((run) => setThen({ run }))}
      </div>
    </dialog>
  )
}
