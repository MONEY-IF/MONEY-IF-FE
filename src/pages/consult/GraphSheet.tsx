import { useContext, useState, type ReactNode } from 'react'
import BalanceChart from './BalanceChart'
import Chevron from './Chevron'
import { monthDay } from './dates'
import { formatWon } from './formatWon'
import type { Verdict } from './judgeMock'
import Sheet from './Sheet'
import { SideContext } from './sideContext'
import SideSheet from './SideSheet'
import SideValues from './SideValues'
import { transition } from './transition'
import ValuesView from './ValuesView'

/** 그래프 아래 설명의 [제목, 첫 줄, 둘째 줄] */
function explain(verdict: Verdict): [string, string, string] {
  const { level, low, emptyDate, keep, amount, available } = verdict
  const day = monthDay(low.date)
  const left = formatWon(Math.abs(low.left))
  const gap = formatWon(Math.abs(available - amount))
  const kept = `꼭 남기기로 한 ${formatWon(keep)}`
  const empty = emptyDate && `${monthDay(emptyDate)}에 통장이 0원이 돼`

  switch (level) {
    case 'safe':
      return [
        `${day}에도 ${left}이 남아`,
        `${kept}을 빼도`,
        `${gap}이 더 있어.`,
      ]
    case 'savings':
      return [
        empty ?? `${day}에 ${left}만 남아`,
        empty ? `${kept}이 모자라.` : `${kept}보다 적어.`,
        `그래서 저축을 ${gap} 줄여야 해.`,
      ]
    case 'line':
      return [`${day}에 ${left}만 남아`, '저축을 멈춰도', `${kept}보다 적어.`]
    case 'short':
      return [empty ?? '', `저축을 멈춰도 ${day}까지`, `${left}이 모자라.`]
  }
}

type GraphSheetProps = {
  verdict: Verdict
  /** 이전 대화면 '오늘' 대신 '그날'이라고 쓴다 */
  past: boolean
  /** 계산 내역에서 말하는 모아 얼굴 */
  face: ReactNode
  onClose: () => void
}

/** 3-7 판정 그래프. 계산 내역은 같은 시트에서 내용만 바꿔 보여준다. PC는 시트 대신 옆 칸이다 */
export default function GraphSheet({
  verdict,
  past,
  face,
  onClose,
}: GraphSheetProps) {
  const side = useContext(SideContext)
  const [showValues, setShowValues] = useState(false)
  /** 계산 내역에 다녀오면 그래프를 다시 그리지 않는다 */
  const [seen, setSeen] = useState(false)
  const { amount, available, date, forecast } = verdict
  const gap = available - amount
  const [title, first, second] = explain(verdict)
  const today = past ? '그날' : '오늘'
  const buyDay =
    forecast.buyDate === date ? today : `${monthDay(forecast.buyDate)}에`

  const show = (values: boolean) => {
    const update = () => {
      setSeen(true)
      setShowValues(values)
    }
    if (side) update()
    else transition('sheet', update)
  }

  const view = showValues
    ? {
        tag: '계산 내역',
        title: '모아가 계산해 봤어',
        onBack: () => show(false),
      }
    : {
        tag: '판정 그래프',
        title: `왜 ${formatWon(Math.abs(gap))} ${gap < 0 ? '초과' : '여유'}일까?`,
        subtitle: `${today}부터 3개월 동안의 통장 잔액이야`,
      }

  const graph = (
    <>
      <div className="consult-card consult-graph">
        <ul>
          <li>안 살 때</li>
          <li>{buyDay} 살 때</li>
          <li>마지노선</li>
        </ul>
        <BalanceChart
          verdict={verdict}
          today={today}
          draw={!seen}
          tall={!!side}
        />
      </div>
      <div className="consult-explain">
        <strong>{title}</strong>
        <p>
          {first}
          <br />
          {second}
        </p>
      </div>
      <button
        type="button"
        className="consult-card consult-more"
        onClick={() => show(true)}
      >
        계산 내역 보기
        <Chevron />
      </button>
    </>
  )

  if (side)
    return (
      <SideSheet
        {...view}
        level={verdict.level}
        moved={seen}
        // 방금 나온 판정의 그래프는 늘 보인다
        onClose={past ? onClose : undefined}
      >
        {showValues ? <SideValues verdict={verdict} face={face} /> : graph}
      </SideSheet>
    )

  return (
    <Sheet {...view} hideClose={showValues} onClose={onClose}>
      {showValues ? <ValuesView verdict={verdict} face={face} /> : graph}
    </Sheet>
  )
}
