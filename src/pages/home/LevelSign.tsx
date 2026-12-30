import type { CSSProperties } from 'react'
import weatherDirty from '../../assets/home/weather-dirty.svg'
import weatherHealthy from '../../assets/home/weather-healthy.svg'
import weatherTired from '../../assets/home/weather-tired.svg'
import type { MoaGrowth } from './homeMock'
import './LevelSign.css'

const STAGES = {
  baby: 'Lv.1 아기 모아',
  kid: 'Lv.2 꼬마 모아',
  teen: 'Lv.3 청소년 모아',
  adult: 'Lv.4 어른 모아',
}

const CONDITIONS = {
  healthy: { name: '건강', weather: weatherHealthy },
  tired: { name: '지침', weather: weatherTired },
  dirty: { name: '꼬질', weather: weatherDirty },
}

type LevelSignProps = MoaGrowth & {
  /** 간판을 눌렀을 때 (모아 성장 단계) */
  onClick?: () => void
}

/** 저축 목표 카드 아래에 매달린 간판. 성장 단계와 모아 상태를 보여준다 */
function LevelSign({ stage, percent, condition, onClick }: LevelSignProps) {
  const { name, weather } = CONDITIONS[condition]
  // 서버는 72.35처럼 소수로 주고, 화면에는 소수점 아래를 버려서 보여준다
  const shownPercent = Math.floor(percent)

  return (
    <button
      type="button"
      className="level-sign"
      aria-label={`${STAGES[stage]}, 성장 ${shownPercent}%, 모아 상태 ${name}. 성장 단계 보기`}
      onClick={onClick}
    >
      <span className="level-sign__growth">
        <span className="level-sign__stage">{STAGES[stage]}</span>
        <span className="level-sign__progress">
          <span
            className="level-sign__bar"
            style={{ '--level-percent': `${percent}%` } as CSSProperties}
          >
            {percent > 0 && <span className="level-sign__fill" />}
          </span>
          {shownPercent}%
        </span>
      </span>
      <span className="level-sign__condition">
        <img src={weather} alt="" />
        {name}
      </span>
    </button>
  )
}

export default LevelSign
