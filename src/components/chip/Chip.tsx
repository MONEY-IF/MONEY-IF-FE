import type { ComponentPropsWithRef } from 'react'
import './Chip.css'

type ChipProps = ComponentPropsWithRef<'button'> & {
  /** 골라진 칩 (예: 결제 방법의 '한번에') */
  selected?: boolean
}

/** 작은 알약 모양 선택 버튼. 켜짐/꺼짐은 aria-pressed로 읽힌다 */
export default function Chip({
  selected = false,
  className,
  ...props
}: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={['chip', className].filter(Boolean).join(' ')}
      {...props}
    />
  )
}
