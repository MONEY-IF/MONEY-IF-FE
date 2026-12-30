import { useState } from 'react'
import bag from '../../assets/consult/bag.svg'
import headphone from '../../assets/consult/headphone.svg'
import shoe from '../../assets/consult/shoe.svg'
import Bubble from './Bubble'
import Chevron from './Chevron'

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
  const [text, setText] = useState('')
  const question = text.trim()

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

      <form
        className="consult-input consult-bottom"
        onSubmit={(e) => {
          e.preventDefault()
          if (question) onAsk(question)
        }}
      >
        <textarea
          rows={1}
          maxLength={200}
          aria-label="사고 싶은 것과 금액"
          placeholder="뭔지, 얼마인지 적어 줘"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter는 보내기, Shift+Enter는 줄바꿈. 한글 조합 중 Enter는 글자를 확정할 뿐이라 보내지 않는다
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing)
              return
            e.preventDefault()
            e.currentTarget.form?.requestSubmit()
          }}
        />
        <button type="submit" aria-label="보내기" disabled={!question}>
          <svg width="16" height="18" viewBox="0 0 16 18" fill="none">
            <path
              d="M8 16.5V1.5M1.5 8L8 1.5L14.5 8"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </form>
    </>
  )
}
