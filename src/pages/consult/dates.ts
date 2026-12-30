// 날짜는 'YYYY-MM-DD' 글자로 주고받는다. UTC로 계산해서 기기 시간대의 영향을 받지 않는다.
const DAY = 86_400_000

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY
}

/** '2026-12-09' → '12월 9일' */
export function monthDay(date: string): string {
  const [, month, day] = date.split('-').map(Number)
  return `${month}월 ${day}일`
}
