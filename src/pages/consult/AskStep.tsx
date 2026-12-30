import bag from '../../assets/consult/bag.svg'
import headphone from '../../assets/consult/headphone.svg'
import shoe from '../../assets/consult/shoe.svg'
import Bubble from './Bubble'
import Chevron from './Chevron'
import Composer from './Composer'

const EXAMPLES = [
  { icon: headphone, text: '오늘 30만 원짜리 헤드폰 사도 돼?' },
  { icon: shoe, text: '다음 주에 운동화 12만 원' },
  { icon: bag, text: '이번 주말 여행 20만 원' },
]

type AskStepProps = {
  onAsk: (text: string) => void
}

/** 3-1 물어보기 */
export default function AskStep({ onAsk }: AskStepProps) {
  return (
    <>
      <Bubble>사고 싶은 게 생겼어?</Bubble>
      <Bubble>뭔지, 얼마인지 말해 줘!</Bubble>

      <section className="consult-card consult-examples">
        <h2 className="consult-card__title">이렇게 말해도 돼</h2>
        <ul>
          {EXAMPLES.map((example) => (
            <li key={example.text}>
              <button type="button" onClick={() => onAsk(example.text)}>
                <img src={example.icon} alt="" />
                <span>{example.text}</span>
                <Chevron />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Composer placeholder="뭔지, 얼마인지 적어 줘" onSend={onAsk} />
    </>
  )
}
