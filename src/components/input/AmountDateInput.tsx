import { useId, useLayoutEffect, useReducer, useRef } from 'react'
import { amountDigits, formatAmountInput } from '../../utils/input'
import dateArrow from './date-arrow.svg'
import './AmountDateInput.css'

type AmountDateInputProps = {
  /** 숫자 문자열. 빈 값은 빈 문자열로 전달한다. */
  amount: string
  onAmountChange: (amount: string) => void
  /** 날짜는 YYYY-MM-DD 형식이다. */
  date: string
  onDateChange: (date: string) => void
  /** 날짜 제한과 오늘 날짜는 서버 또는 호출하는 화면이 제공한다. */
  minDate?: string
  maxDate?: string
  today?: string
  disabled?: boolean
  error?: string
}

/** 저축 기록 화면의 금액과 실제 저축 날짜 입력 */
export default function AmountDateInput({
  amount,
  onAmountChange,
  date,
  onDateChange,
  minDate,
  maxDate,
  today,
  disabled = false,
  error,
}: AmountDateInputProps) {
  const amountId = useId()
  const dateId = useId()
  const errorId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const caretRef = useRef<number | null>(null)
  const [, refreshCaret] = useReducer((revision: number) => revision + 1, 0)
  const formatted = formatAmountInput(amount)

  useLayoutEffect(() => {
    if (
      caretRef.current !== null &&
      inputRef.current === document.activeElement
    ) {
      inputRef.current?.setSelectionRange(caretRef.current, caretRef.current)
    }
    caretRef.current = null
  })

  const displayDate =
    date && date === today
      ? '오늘'
      : date
        ? date.slice(5).replace('-', '.')
        : '날짜'

  return (
    <div className="amount-date-field" data-disabled={disabled || undefined}>
      <div className="amount-date-field__frame">
        <div className="amount-date-field__paper">
          <label className="amount-date-field__sr-only" htmlFor={amountId}>
            저축 금액
          </label>
          <label
            className="amount-date-field__amount-wrap"
            htmlFor={amountId}
            data-long={formatted.length >= 10 || undefined}
          >
            <span className="amount-date-field__measure" aria-hidden="true">
              {formatted || '금액 입력하기'}
            </span>
            <input
              ref={inputRef}
              id={amountId}
              className="amount-date-field__amount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="금액 입력하기"
              value={formatted}
              disabled={disabled}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                const value = event.currentTarget.value
                const cursor =
                  event.currentTarget.selectionStart ?? value.length
                const digitsBeforeCursor = value
                  .slice(0, cursor)
                  .replace(/[^0-9]/g, '').length
                const next = amountDigits(value)
                const nextFormatted = formatAmountInput(next)
                let position = 0
                let digitsSeen = 0
                while (
                  position < nextFormatted.length &&
                  digitsSeen < digitsBeforeCursor
                ) {
                  if (/\d/.test(nextFormatted[position])) digitsSeen += 1
                  position += 1
                }
                caretRef.current = position
                onAmountChange(next)
                // 쉼표만 지워 숫자 값이 그대로여도 커서를 복원한다.
                refreshCaret()
              }}
            />
            {formatted && <span aria-hidden="true">원</span>}
          </label>
          <div className="amount-date-field__date">
            <label className="amount-date-field__sr-only" htmlFor={dateId}>
              저축한 날짜
            </label>
            <span
              className="amount-date-field__date-display"
              aria-hidden="true"
            >
              <span>{displayDate}</span>
              <img src={dateArrow} alt="" />
            </span>
            <input
              id={dateId}
              type="date"
              value={date}
              min={minDate}
              max={maxDate}
              disabled={disabled}
              onChange={(event) => onDateChange(event.currentTarget.value)}
            />
          </div>
        </div>
      </div>
      {error && (
        <p className="amount-date-field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
