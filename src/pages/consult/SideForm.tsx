import { useEffect, useRef, type ReactNode } from 'react'
import SidePart from './SidePart'

type SideFormProps = {
  tag: string
  /** Esc를 눌렀을 때 */
  onClose: () => void
  children: ReactNode
}

/** 휴대폰에서 시트로 적는 내용을 PC 옆 칸에 넣는 틀 */
export default function SideForm({ tag, onClose, children }: SideFormProps) {
  return (
    <SidePart tag={tag}>
      <Form onClose={onClose}>{children}</Form>
    </SidePart>
  )
}

function Form({ onClose, children }: Omit<SideFormProps, 'tag'>) {
  const ref = useRef<HTMLDivElement>(null)

  // 옆 칸은 누른 버튼과 떨어져 있어서 초점도 옮겨 준다
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])

  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="consult-write"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      {children}
    </div>
  )
}
