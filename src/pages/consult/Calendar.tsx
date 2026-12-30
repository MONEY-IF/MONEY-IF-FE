import { useState } from 'react'
import { addDays } from './dates'
import { transition } from './transition'

type CalendarProps = {
  value: string
  min: string
  /** 없으면 끝없이 넘길 수 있다 */
  max?: string
  onChange: (date: string) => void
}

const WEEK = ['일', '월', '화', '수', '목', '금', '토']

/** '2026-12-12'의 달에서 n달 옮긴 1일 */
function monthStart(date: string, n = 0): string {
  const [year, month] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1 + n, 1)).toISOString().slice(0, 10)
}

function Arrow({ d }: { d: string }) {
  return (
    <svg width="7" height="13" viewBox="0 0 7 13" fill="none">
      <path
        d={d}
        stroke="#77573f"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** 한 달 달력. 공통 날짜 입력(#5)이 나오면 바꾼다 */
export default function Calendar({ value, min, max, onChange }: CalendarProps) {
  const [first, setFirst] = useState(monthStart(value))
  const next = monthStart(first, 1)
  // 달마다 줄 수가 달라 시트 높이도 같이 바뀐다
  const show = (month: string) => transition('sheet', () => setFirst(month))
  const [year, month] = first.split('-').map(Number)
  const days: string[] = []
  for (let day = first; day < next; day = addDays(day, 1)) days.push(day)

  return (
    <div className="consult-calendar">
      <div className="consult-calendar__month">
        <button
          type="button"
          aria-label="이전 달"
          disabled={first <= min}
          onClick={() => show(monthStart(first, -1))}
        >
          <Arrow d="M6 1L1 6.5L6 12" />
        </button>
        <strong aria-live="polite">
          {year}년 {month}월
        </strong>
        <button
          type="button"
          aria-label="다음 달"
          disabled={max !== undefined && next > max}
          onClick={() => show(next)}
        >
          <Arrow d="M1 1L6 6.5L1 12" />
        </button>
      </div>
      <div className="consult-calendar__days">
        {WEEK.map((name) => (
          <span key={name}>{name}</span>
        ))}
        {days.map((day, i) => (
          <button
            key={day}
            type="button"
            aria-label={`${month}월 ${i + 1}일`}
            aria-pressed={day === value}
            data-sunday={new Date(day).getUTCDay() === 0 || undefined}
            disabled={day < min || (max !== undefined && day > max)}
            style={
              i === 0
                ? { gridColumnStart: new Date(day).getUTCDay() + 1 }
                : undefined
            }
            onClick={() => onChange(day)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}
