import { useContext } from 'react'
import bag from '../../assets/consult/bag.svg'
import headphone from '../../assets/consult/headphone.svg'
import shoe from '../../assets/consult/shoe.svg'
import Bubble from './Bubble'
import Chevron from './Chevron'
import Composer from './Composer'
import HistoryButton from './HistoryButton'
import { SideContext } from './sideContext'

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

type AskStepProps = {
  /** 첫 판정인지 */
  intro: boolean
  onAsk: (text: string) => void
  /** [이전 대화]를 눌렀을 때 */
  onOpenHistory: () => void
}

/** 3-1 물어보기 */
export default function AskStep({ intro, onAsk, onOpenHistory }: AskStepProps) {
  const side = useContext(SideContext)
  return (
    <>
      {intro && (
        <section className="consult-frame consult-guide">
          <div>
            <h2>세 가지만 하면 끝나!</h2>
            <ol>
              <li aria-current="step">뭘 살지</li>
              <li>내 돈</li>
              <li>결과</li>
            </ol>
          </div>
        </section>
      )}
      <Bubble>사고 싶은 게 생겼어?</Bubble>
      <Bubble>뭔지, 얼마인지 말해 줘!</Bubble>

      <section className="consult-card consult-examples">
        <h2 className="consult-card__title">이렇게 말해도 돼</h2>
        <ul>
          {(intro ? FIRST_EXAMPLES : EXAMPLES).map((example) => (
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

      {/* 첫 판정에는 이전 대화가 없다. PC는 이전 대화가 옆 칸에, 입력창이 채팅방 아래에 늘 있다 */}
      {!intro && !side && <HistoryButton onClick={onOpenHistory} />}
      {!side && (
        <Composer placeholder="뭔지, 얼마인지 적어 줘" onSend={onAsk} />
      )}
    </>
  )
}
