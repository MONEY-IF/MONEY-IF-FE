import { useState } from 'react'
import Moa, {
  type MoaCondition,
  type MoaMotion,
  type MoaStage,
} from '../../components/moa/Moa'

/** 건강한 모아를 눌렀을 때 하는 동작. 아기는 까르르 웃고 나머지는 인사한다 */
const TAP_MOTION: Record<MoaStage, MoaMotion> = {
  baby: 'b-roll',
  kid: 'k-greet',
  teen: 's-greet',
  adult: 'greet',
}

type HomeMoaProps = {
  stage: MoaStage
  condition: MoaCondition
}

/**
 * 홈에 서 있는 모아. 건강할 때 누르면 반응한다.
 * 지침·꼬질은 디자이너가 새 동작을 주면 넣는다. 그전에는 눌러도 가만히 있는다.
 */
function HomeMoa({ stage, condition }: HomeMoaProps) {
  const [motion, setMotion] = useState<MoaMotion>()
  const canTap = condition === 'healthy'

  return (
    <div className="home__moa">
      <Moa
        stage={stage}
        condition={condition}
        motion={canTap ? motion : undefined}
        onMotionEnd={() => setMotion(undefined)}
      />
      {/* 움직이는 중에 또 눌러도 값이 같아서 처음부터 다시 하지 않는다 */}
      {canTap && (
        <button
          type="button"
          className="home__moa-tap"
          aria-label="모아"
          onClick={() => setMotion(TAP_MOTION[stage])}
        />
      )}
    </div>
  )
}

export default HomeMoa
