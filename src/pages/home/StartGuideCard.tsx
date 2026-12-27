import acorn from '../../assets/home/guide-acorn.svg'
import arrow from '../../assets/home/arrow.svg'
import type { StartGuide } from './homeMock'
import './StartGuideCard.css'

type StartGuideCardProps = StartGuide & {
  /** 카드를 눌렀을 때 (시작 가이드 화면) */
  onClick?: () => void
}

/** 처음 온 사람에게 다음에 할 일을 알려주는 카드. 둘 다 끝내면 나오지 않는다 */
function StartGuideCard({ recorded, consulted, onClick }: StartGuideCardProps) {
  const doneCount = Number(recorded) + Number(consulted)
  const next = recorded ? '모아에게 물어보기' : '첫 저축 기록하기'

  return (
    <button
      type="button"
      className="start-guide"
      aria-label={`시작 가이드 2개 중 ${doneCount}개 완료. 다음은 ${next}`}
      onClick={onClick}
    >
      <img src={acorn} alt="" />
      <span className="start-guide__next">{next}</span>
      <span className="start-guide__count">{doneCount}/2</span>
      <img src={arrow} alt="" />
    </button>
  )
}

export default StartGuideCard
