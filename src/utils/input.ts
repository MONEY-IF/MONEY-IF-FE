/** 입력한 숫자만 보존한다. 금액 상한은 사용하는 화면에서 정한다. */
export function amountDigits(value: string): string {
  return value.replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '')
}

/** 큰 금액도 숫자로 변환하지 않고 천 단위로 표시한다. */
export function formatAmountInput(value: string): string {
  return amountDigits(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/** YYYY-MM-DD 형식의 실제 날짜인지 확인한다. 시간대 변환을 사용하지 않는다. */
export function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1 || month < 1 || month > 12 || day < 1) return false
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day <= days[month - 1]
}

/** 기록 가능한 기간. 서버가 정한 기간과 오늘을 모두 확인한 뒤 사용한다. */
export function savingsDateRange(start: string, end: string, today: string) {
  if (![start, end, today].every(isCalendarDate) || start > end) return null
  const max = end < today ? end : today
  return start <= max ? { min: start, max } : null
}

/** 서버가 정한 허용 기간을 양 끝 날짜를 포함해 적용한다. */
export function isDateInRange(
  value: string,
  range: { min?: string; max?: string } = {},
): boolean {
  if (!isCalendarDate(value)) return false
  if (range.min && (!isCalendarDate(range.min) || value < range.min))
    return false
  if (range.max && (!isCalendarDate(range.max) || value > range.max))
    return false
  return true
}
