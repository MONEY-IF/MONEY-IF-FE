import acorn from '../../assets/home/acorn.svg'
import acornFace from '../../assets/home/acorn-face.svg'
import heart from '../../assets/home/heart.svg'
import heartFace from '../../assets/home/heart-face.svg'
import plus from '../../assets/home/plus.svg'
import './HomeCounters.css'

type HomeCountersProps = {
  /** 지금 가진 도토리 개수 */
  acorns: number
  /** 지금까지 모은 경험치. 하트로 보여준다 */
  experience: number
  /** 도토리나 하트를 눌렀을 때 (도토리 저장고) */
  onOpenStorage?: () => void
  /** +를 눌렀을 때 (도토리 모으는 방법) */
  onOpenAcornGuide?: () => void
}

/** 홈 왼쪽 위의 도토리와 하트. 숫자가 길어지면 칸도 같이 늘어난다 */
function HomeCounters({
  acorns,
  experience,
  onOpenStorage,
  onOpenAcornGuide,
}: HomeCountersProps) {
  const acornText = acorns.toLocaleString('ko-KR')
  // 경험치는 150.50처럼 소수로 올 수 있어서 소수점 아래를 버린다
  const experienceText = Math.floor(experience).toLocaleString('ko-KR')

  return (
    <div className="home-counters">
      <div className="home-counter home-counter--acorn">
        <button
          type="button"
          className="home-counter__main"
          aria-label={`도토리 ${acornText}개, 저장고 보기`}
          onClick={onOpenStorage}
        >
          <img className="home-counter__icon" src={acorn} alt="" />
          <img className="home-counter__face" src={acornFace} alt="" />
          {acornText}
        </button>
        <button
          type="button"
          className="home-counter__plus"
          aria-label="도토리 모으는 방법 보기"
          onClick={onOpenAcornGuide}
        >
          <img src={plus} alt="" />
        </button>
      </div>
      <div className="home-counter home-counter--heart">
        <button
          type="button"
          className="home-counter__main"
          aria-label={`경험치 ${experienceText}, 저장고 보기`}
          onClick={onOpenStorage}
        >
          <img className="home-counter__icon" src={heart} alt="" />
          <img className="home-counter__face" src={heartFace} alt="" />
          {experienceText}
        </button>
      </div>
    </div>
  )
}

export default HomeCounters
