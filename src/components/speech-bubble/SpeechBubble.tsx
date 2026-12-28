import tail from './tail.svg'
import './SpeechBubble.css'

type SpeechBubbleProps = {
  /** 보여줄 글. 줄을 바꾸려면 \n을 넣는다. 너비는 글 길이에 맞춰 늘어난다 */
  text: string
  /** false면 살짝 내려가며 사라진다 */
  visible?: boolean
  /** 넣으면 누를 수 있는 안내 말풍선, 빼면 모아가 하는 말이 된다 */
  onClick?: () => void
}

/** 꼬리가 아래로 달린 말풍선. 놓을 자리는 부르는 쪽에서 정한다 */
function SpeechBubble({ text, visible = true, onClick }: SpeechBubbleProps) {
  return (
    <div className={`speech-bubble${visible ? '' : ' speech-bubble--hidden'}`}>
      {onClick ? (
        <button type="button" className="speech-bubble__hint" onClick={onClick}>
          {text}
        </button>
      ) : (
        <p
          className={`speech-bubble__talk${text.includes('\n') ? ' speech-bubble__talk--lines' : ''}`}
        >
          {text}
        </p>
      )}
      <img src={tail} alt="" />
    </div>
  )
}

export default SpeechBubble
