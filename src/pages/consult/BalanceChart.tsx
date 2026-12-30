import { addDays, daysBetween, monthDay } from './dates'
import type { Verdict } from './judgeMock'

// 시안의 그래프 칸 크기. 0원 선은 아래에서 33px 위에 있다
const WIDTH = 302
const HEIGHT = 185
const ZERO_Y = 152
const TOP_Y = 8

type Tick = { day: number; low?: boolean }

/** 오늘부터 3개월 동안의 통장 잔액. 가장 위험한 날에 동그라미를 찍는다 */
export default function BalanceChart({ verdict }: { verdict: Verdict }) {
  const { date, forecast, keep, low, emptyDate } = verdict
  const { skip, buy } = forecast
  const last = skip.length - 1
  const max = Math.max(...skip, ...buy, keep, 1)

  const x = (day: number) => 4 + (day / last) * (WIDTH - 8)
  // 통장은 0원 아래로 내려가지 않는다
  const y = (won: number) =>
    ZERO_Y - (Math.max(0, won) / max) * (ZERO_Y - TOP_Y)
  const points = (list: number[]) =>
    list
      .map((won, day) => `${x(day).toFixed(1)},${y(won).toFixed(1)}`)
      .join(' ')

  const markDate = emptyDate ?? low.date
  const markDay = daysBetween(date, markDate)

  // 날짜는 오늘, 월급날, 마지막 날. 위험한 날과 12일 안쪽으로 붙은 날짜는 겹쳐서 뺀다
  const paydays = skip
    .map((_, day) => day)
    .filter((day) => day > 0 && addDays(date, day).endsWith('-10'))
    .filter((day) => last - day > 12)
  const ticks: Tick[] = [...paydays, last]
    .filter((day) => Math.abs(day - markDay) > 12)
    .map((day) => ({ day }))
  if (markDay > 0) ticks.push({ day: markDay, low: true })
  ticks.sort((a, b) => a.day - b.day)
  const short = ticks.length > 3

  const label = (day: number) => {
    const text = monthDay(addDays(date, day))
    return short ? text.replace('월 ', '/').replace('일', '') : text
  }

  return (
    <svg
      className="consult-chart"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`통장 잔액 그래프. 사면 ${monthDay(markDate)}에 가장 위험해`}
    >
      <line
        x1="0"
        x2={WIDTH}
        y1={ZERO_Y}
        y2={ZERO_Y}
        stroke="#ead9c4"
        strokeWidth="1.5"
      />
      <line
        x1="0"
        x2={WIDTH}
        y1={y(keep)}
        y2={y(keep)}
        stroke="#77573f"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={points(skip)} stroke="#cbb59f" strokeWidth="2.5" />
        <polyline points={points(buy)} stroke="var(--graph)" strokeWidth="3" />
      </g>
      <circle
        cx={x(markDay)}
        cy={y(emptyDate ? 0 : low.left)}
        r="4.5"
        fill="#fff"
        stroke="var(--graph)"
        strokeWidth="3"
      />
      <text x="0" y="181" data-low={markDay === 0 || undefined}>
        오늘
      </text>
      {ticks.map((tick) => (
        <text
          key={tick.day}
          // 위험한 날이 오늘과 가까우면 '오늘' 글자 뒤로 민다. 끝 날짜는 오른쪽에 맞춘다
          x={tick.day > last - 8 ? WIDTH - 1 : Math.max(43, x(tick.day))}
          y="181"
          textAnchor={tick.day > last - 8 ? 'end' : 'middle'}
          data-low={tick.low}
        >
          {label(tick.day)}
        </text>
      ))}
    </svg>
  )
}
