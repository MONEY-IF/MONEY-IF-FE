import { useRef, type MouseEvent } from 'react'
import Moa, {
  type MoaCondition,
  type MoaHandle,
  type MoaStage,
} from '../../components/moa/Moa'

type HomeMoaProps = {
  stage: MoaStage
  condition: MoaCondition
}

/**
 * 홈에 서 있는 모아. 누르는 곳마다 다르게 반응하고, 가만히 두면 가끔 혼자 움직인다.
 * 눌러도 모아 상태는 바뀌지 않는다. 상태는 정산 때만 바뀐다.
 */
function HomeMoa({ stage, condition }: HomeMoaProps) {
  const moaRef = useRef<MoaHandle>(null)

  // 키보드로 누르면 누른 자리가 없다 (detail이 0)
  const handleClick = ({ detail, clientX, clientY }: MouseEvent) =>
    moaRef.current?.touch(detail === 0 ? undefined : { x: clientX, y: clientY })

  return (
    <div className="home__moa">
      <Moa ref={moaRef} stage={stage} condition={condition} lively />
      <button
        type="button"
        className="home__moa-tap"
        aria-label="모아"
        onClick={handleClick}
      />
    </div>
  )
}

export default HomeMoa
