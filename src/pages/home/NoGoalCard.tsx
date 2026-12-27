import Button from '../../components/common/Button'
import './GoalCard.css'

type NoGoalCardProps = {
  /** [저축 목표 정하기]를 눌렀을 때 */
  onSetGoal?: () => void
}

/** 저축 목표를 아직 정하지 않았을 때, 저축 목표 카드 자리에 대신 나온다 */
function NoGoalCard({ onSetGoal }: NoGoalCardProps) {
  return (
    <div className="goal-card goal-card--empty">
      <span className="goal-card__title">저축 목표</span>
      <p className="goal-card__question">얼마씩 모을지 정해 볼까?</p>
      <Button className="goal-card__set" onClick={onSetGoal}>
        저축 목표 정하기
      </Button>
    </div>
  )
}

export default NoGoalCard
