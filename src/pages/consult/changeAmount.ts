import { flushSync } from 'react-dom'

/** 금액 칸에서 숫자만 뽑아 넘긴다. 쉼표가 다시 찍혀도 커서는 고치던 자리에 둔다 */
export function changeAmount(
  input: HTMLInputElement,
  maxDigits: number,
  onChange: (amount: number | null) => void,
) {
  const { value, selectionStart } = input
  const before = value.slice(0, selectionStart ?? value.length)
  let left = before.replace(/\D/g, '').length
  const digits = value.replace(/\D/g, '').slice(0, maxDigits)
  flushSync(() => onChange(digits ? Number(digits) : null))
  // 커서 앞에 있던 숫자 개수만큼 다시 세어 자리를 찾는다
  let caret = 0
  while (left > 0 && caret < input.value.length)
    if (input.value[caret++] !== ',') left--
  input.setSelectionRange(caret, caret)
}
