import { addDays, daysBetween, monthDay } from './dates'
import type { Verdict } from './judgeMock'

// 시안의 그래프 칸 크기. ZERO_Y는 0원 선, TEXT_Y는 날짜 글자의 높이다
const SIZE = { WIDTH: 302, HEIGHT: 185, ZERO_Y: 152, TEXT_Y: 181 }
const TALL_SIZE = { WIDTH: 292, HEIGHT: 252, ZERO_Y: 209, TEXT_Y: 247 }
const TOP_Y = 8

type Tick = { day: number; low?: boolean }

type BalanceChartProps = {
  verdict: Verdict
  /** 첫날을 부르는 말. '오늘'이나 '그날' */
  today: string
  /** 선이 왼쪽부터 그려지게 할지 */
  draw: boolean
  /** PC 옆 칸의 세로로 긴 그래프 */
  tall?: boolean
}

/** 오늘부터 3개월 동안의 통장 잔액. 가장 위험한 날에 동그라미를 찍는다 */
export default function BalanceChart({
  verdict,
  today,
  draw,
  tall = false,
}: BalanceChartProps) {
  const { WIDTH, HEIGHT, ZERO_Y, TEXT_Y } = tall ? TALL_SIZE : SIZE
  const { date, forecast, keep, low, emptyDate } = verdict
  const { skip, buy, paydays } = forecast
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

  // 날짜는 오늘, 돈이 들어오는 날, 마지막 날. 위험한 날이나 앞 날짜와 16일 안쪽으로 붙은 날짜는 겹쳐서 뺀다.
  // 마지막 날짜는 오른쪽에 맞춰 써서 자리를 더 차지한다
  const days: number[] = []
  for (const day of paydays)
    if (
      day - (days.at(-1) ?? 0) > 16 &&
      last - day > 24 &&
      Math.abs(day - markDay) > 16
    )
      days.push(day)
  if (last - markDay > 24) days.push(last)
  const ticks: Tick[] = days.map((day) => ({ day }))
  if (markDay > 0) ticks.push({ day: markDay, low: true })
  ticks.sort((a, b) => a.day - b.day)
  // 날짜가 많아 붙으면 위험한 날은 점 위에 쓴다
  const lifted = ticks.length > 3
  const markY = y(emptyDate ? 0 : low.left)

  return (
    <svg
      className="consult-chart"
      data-draw={draw || undefined}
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
      <g
        className="consult-chart__lines"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points={points(skip)} stroke="#cbb59f" strokeWidth="2.5" />
        <polyline points={points(buy)} stroke="var(--graph)" strokeWidth="3" />
      </g>
      <circle
        cx={x(markDay)}
        cy={markY}
        r="4.5"
        fill="#fff"
        stroke="var(--graph)"
        strokeWidth="3"
      />
      <text x="0" y={TEXT_Y} data-low={markDay === 0 || undefined}>
        {today}
      </text>
      {ticks.map((tick) => (
        <text
          key={tick.day}
          // 위험한 날이 오늘과 가까우면 '오늘' 글자 뒤로 민다. 끝 날짜는 오른쪽에 맞춘다
          x={tick.day > last - 8 ? WIDTH - 1 : Math.max(50, x(tick.day))}
          y={tick.low && lifted ? Math.min(markY, y(keep)) - 9 : TEXT_Y}
          textAnchor={tick.day > last - 8 ? 'end' : 'middle'}
          data-low={tick.low}
        >
          {monthDay(addDays(date, tick.day))}
        </text>
      ))}
    </svg>
  )
}
