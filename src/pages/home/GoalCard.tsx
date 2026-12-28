import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import acornMarker from '../../assets/home/acorn-marker.svg'
import { formatAmount } from '../../utils/formatAmount'
import type { SavingGoal } from './homeMock'
import './GoalCard.css'

const MAX_FONT = 30
const MIN_FONT = 18

/**
 * 금액이 칸보다 길면 글자를 2px씩 줄인다 (30px에서 시작해 18px까지).
 * 18px로도 모자라면 뒤의 목표 금액을 14px에서 12px로 줄인다
 */
function fitAmount(row: HTMLElement) {
  let size = MAX_FONT
  row.style.removeProperty('--goal-total-size')
  row.style.setProperty('--goal-amount-size', `${size}px`)
  while (size > MIN_FONT && row.scrollWidth > row.clientWidth) {
    size -= 2
    row.style.setProperty('--goal-amount-size', `${size}px`)
  }
  if (row.scrollWidth > row.clientWidth)
    row.style.setProperty('--goal-total-size', '12px')
}

function message({ goal, saved, remaining }: SavingGoal, isFirst: boolean) {
  if (isFirst) return `이번 달은 ${formatAmount(goal)}부터!`
  // 퍼센트는 서버가 100에서 멈춰 줄 수도 있어서 금액으로 비교한다
  if (saved > goal) return '목표를 넘게 모았어!'
  if (remaining <= 0) return '이번 달 목표를 다 모았어!'
  return `목표까지 ${formatAmount(remaining)} 남았어!`
}

type GoalCardProps = SavingGoal & {
  /** 아직 한 번도 저축을 기록하지 않았으면 true. 아래 글이 첫인사로 바뀐다 */
  isFirst?: boolean
  /** 카드를 눌렀을 때 (이번 달 목표 화면으로 이동) */
  onClick?: () => void
}

/** 홈의 이번 달 저축 목표 카드. 받은 값을 보여주기만 하고 계산하지 않는다 */
function GoalCard({ isFirst = false, onClick, ...savingGoal }: GoalCardProps) {
  const { month, goal, saved, percent } = savingGoal
  const rowRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const row = rowRef.current!
    const fit = () => fitAmount(row)
    fit()
    // 글꼴이 늦게 도착하면 글자 너비가 달라져서 다시 잰다
    document.fonts.addEventListener('loadingdone', fit)
    return () => document.fonts.removeEventListener('loadingdone', fit)
  }, [saved, goal])

  // 막대는 100%에서 멈추고 숫자만 올라간다
  const bar = {
    '--goal-percent': `${Math.min(Math.max(percent, 0), 100)}%`,
  } as CSSProperties

  return (
    <button type="button" className="goal-card" onClick={onClick}>
      <span className="goal-card__title">{month}월 저축 목표</span>
      <span ref={rowRef} className="goal-card__amount">
        <strong>{formatAmount(saved)}</strong>
        <span>/ {formatAmount(goal)}</span>
      </span>
      <span className="goal-card__progress">
        <span className="goal-card__bar" style={bar}>
          <span className="goal-card__fill" />
          <img className="goal-card__acorn" src={acornMarker} alt="" />
        </span>
        <strong className="goal-card__percent">{percent}%</strong>
      </span>
      <span className="goal-card__message">{message(savingGoal, isFirst)}</span>
    </button>
  )
}

export default GoalCard
