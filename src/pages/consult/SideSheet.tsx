import { useEffect, useRef, type ReactNode } from 'react'
import BackButton from '../../components/screen/BackButton'
import CloseIcon from './CloseIcon'
import type { VerdictLevel } from './judgeMock'
import SidePart from './SidePart'

type SideSheetProps = {
  tag: string
  title: string
  subtitle?: string
  /** 판정에 맞는 색을 쓴다 */
  level: VerdictLevel
  /** 내용을 바꿔서 나온 것인지. 그러면 화면 읽기 프로그램이 제목부터 읽게 한다 */
  moved: boolean
  onBack?: () => void
  /** 없으면 닫을 수 없다 */
  onClose?: () => void
  children: ReactNode
}

/** 휴대폰에서 시트(Sheet)로 나오는 내용을 PC 옆 칸에 넣는 틀 */
export default function SideSheet({
  tag,
  title,
  subtitle,
  level,
  moved,
  onBack,
  onClose,
  children,
}: SideSheetProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (moved) titleRef.current?.focus()
  }, [moved, title])

  return (
    <SidePart tag={tag}>
      <div className="consult-result" data-level={level}>
        <header className="consult-side__head">
          {onBack && <BackButton onClick={onBack} />}
          <h3 ref={titleRef} tabIndex={-1}>
            {title}
          </h3>
          {subtitle && <p>{subtitle}</p>}
          {onClose && (
            <button
              type="button"
              className="consult-side__close"
              aria-label="닫기"
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          )}
        </header>
        {children}
      </div>
    </SidePart>
  )
}
