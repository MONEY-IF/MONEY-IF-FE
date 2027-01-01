import Dialog from '../../components/dialog/Dialog'
import Button from '../../components/common/Button'
import healthyIcon from '../../assets/home/weather-healthy.svg'
import tiredIcon from '../../assets/home/weather-tired.svg'
import dirtyIcon from '../../assets/home/weather-dirty.svg'
import './SettlementResult.css'

export type SettlementResultData = {
  periodLabel: string
  rate: number
  savedAmount: number
  goalAmount: number
  experience: number
  nextLevelRemaining?: number
  achievementAcorns?: number
  bonusAcorns?: number
  statusLabel: string
  statusMessage: string
  statusIcon: 'healthy' | 'tired' | 'dirty'
  missedPeriods?: number
}

type Props = {
  open: boolean
  result: SettlementResultData
  onNext: () => void
  nextLabel?: string
  onRecovery?: () => void
}

const number = (value: number) => value.toLocaleString('ko-KR')
const statusIcons = { healthy: healthyIcon, tired: tiredIcon, dirty: dirtyIcon }

/** 정산 수치와 상태 전이는 서버 결과를 그대로 표시한다. */
export default function SettlementResult({
  open,
  result,
  onNext,
  nextLabel = '모아의 집으로',
  onRecovery,
}: Props) {
  return (
    <Dialog
      open={open}
      title={`${result.periodLabel} 결과`}
      variant="sheet"
      focusTitle
      closeOnEscape={false}
      onClose={() => {}}
    >
      <div className="settlement-result">
        {result.missedPeriods && result.missedPeriods > 1 ? (
          <p className="settlement-result__missed">
            밀린 {number(result.missedPeriods)}번을 한꺼번에 정산했어
          </p>
        ) : null}
        <div className="settlement-result__board">
          <div className="settlement-result__paper">
            <div>
              <span>지킴률</span>
              <strong>{number(Math.floor(result.rate))}%</strong>
            </div>
            <div className="settlement-result__amount">
              <span>모은 돈</span>
              <div>
                <strong>{number(result.savedAmount)}원</strong>
                <small> / {number(result.goalAmount)}원</small>
              </div>
            </div>
          </div>
        </div>
        <dl className="settlement-result__rewards">
          <div>
            <dt>받은 경험치</dt>
            <dd>+{number(Math.floor(result.experience))}</dd>
          </div>
          {result.nextLevelRemaining !== undefined && (
            <div>
              <dt>다음 단계까지</dt>
              <dd className="settlement-result__neutral">
                {number(result.nextLevelRemaining)}
              </dd>
            </div>
          )}
          {result.achievementAcorns !== undefined &&
            result.achievementAcorns > 0 && (
              <div>
                <dt>목표 달성 도토리</dt>
                <dd>+{number(result.achievementAcorns)}</dd>
              </div>
            )}
          {result.bonusAcorns !== undefined && result.bonusAcorns > 0 && (
            <div>
              <dt>더 모은 보너스 도토리</dt>
              <dd>+{number(result.bonusAcorns)}</dd>
            </div>
          )}
        </dl>
        <div className="settlement-result__status">
          <div className="settlement-result__status-head">
            <span>다음 달 모아와 집의 상태</span>
            <strong>
              <img src={statusIcons[result.statusIcon]} alt="" />
              {result.statusLabel}
            </strong>
          </div>
          <p>{result.statusMessage}</p>
        </div>
        <div className="settlement-result__actions">
          {onRecovery && (
            <Button className="settlement-result__later" onClick={onNext}>
              나중에
            </Button>
          )}
          <Button
            className="settlement-result__next"
            onClick={onRecovery ?? onNext}
            fullWidth
          >
            {onRecovery ? '회복 미션 하기' : nextLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
