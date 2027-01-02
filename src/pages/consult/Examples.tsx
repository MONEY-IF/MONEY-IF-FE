import bag from '../../assets/consult/bag.svg'
import headphone from '../../assets/consult/headphone.svg'
import shoe from '../../assets/consult/shoe.svg'
import Chevron from './Chevron'

const EXAMPLES = [
  { icon: headphone, text: '오늘 30만 원짜리 헤드폰 사도 돼?' },
  { icon: shoe, text: '다음 주에 운동화 12만 원' },
  { icon: bag, text: '이번 주말 여행 20만 원' },
]

const FIRST_EXAMPLES = [
  EXAMPLES[0],
  { icon: shoe, text: '오늘 12만 원짜리 운동화 사도 돼?' },
  EXAMPLES[2],
]

type ExamplesProps = {
  /** 첫 판정인지 */
  intro: boolean
  disabled?: boolean
  onAsk: (text: string) => void
}

/** 누르면 그대로 물어보는 예시 */
export default function Examples({ intro, disabled, onAsk }: ExamplesProps) {
  return (
    <section className="consult-card consult-examples">
      <h2 className="consult-card__title">이렇게 말해도 돼</h2>
      <ul>
        {(intro ? FIRST_EXAMPLES : EXAMPLES).map((example) => (
          <li key={example.text}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onAsk(example.text)}
            >
              <img src={example.icon} alt="" />
              <span>{example.text}</span>
              <Chevron />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
