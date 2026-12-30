import type { CSSProperties } from 'react'

type AmountInputProps = {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  placeholder?: string
  autoFocus?: boolean
}

/** 쉼표가 찍히는 금액 칸. 공통 금액 입력(#5)이 나오면 바꾼다 */
export default function AmountInput({
  label,
  value,
  onChange,
  placeholder,
  autoFocus,
}: AmountInputProps) {
  const text = value === null ? '' : value.toLocaleString('ko-KR')

  return (
    <span className="consult-amount">
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        placeholder={placeholder}
        autoFocus={autoFocus}
        value={text}
        style={
          { '--chars': (text || placeholder || '0').length } as CSSProperties
        }
        onChange={(e) => {
          // 9자리(10억 미만)까지만 받는다. 정확한 상한은 정책이 나오면 바꾼다
          const digits = e.target.value.replace(/\D/g, '').slice(0, 9)
          onChange(digits ? Number(digits) : null)
        }}
      />
      {text && '원'}
    </span>
  )
}
