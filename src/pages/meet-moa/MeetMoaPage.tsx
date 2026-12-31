import { useRef, useState } from 'react'
import Button from '../../components/common/Button'
import RoomScreen from '../../components/room-screen/RoomScreen'
import './MeetMoaPage.css'

const HELLO = {
  lines: ['안녕! 나는 모아야', '너의 저축, 내가 같이 지켜줄게!'],
  answers: ['반가워, 모아야!', '저축 습관을 만들어 볼까?'],
}

// 마지막 말은 서비스가 지키는 약속이다 (ONB-08)
const PROMISE = {
  lines: [
    '저축을 기록하면 내가 쑥쑥 자라',
    '큰돈 쓰기 전에 같이 계산해 줄게',
    '혼내거나 평가하지 않을게, 약속!',
  ],
  answers: ['응, 약속!', '좋아! 이제 함께 시작해 보자'],
}

type MeetMoaPageProps = {
  /** 대화가 끝났을 때. 다음 화면(저축 목표)으로 간다 */
  onDone?: () => void
}

/** 모아 만나기 (1-4). 모아와 두 번 말을 주고받는다. 어떤 답을 골라도 이야기는 같다 */
function MeetMoaPage({ onDone }: MeetMoaPageProps) {
  /** 첫인사에 고른 답. 아직 고르지 않았으면 null */
  const [reply, setReply] = useState<string | null>(null)
  const { lines, answers } = reply === null ? HELLO : PROMISE
  /** 마지막 답을 빠르게 두 번 눌러도 onDone은 한 번만 부른다 */
  const isDone = useRef(false)

  const choose = (answer: string) => {
    if (reply === null) {
      setReply(answer)
      return
    }
    if (isDone.current) return
    isDone.current = true
    onDone?.()
  }

  return (
    <RoomScreen
      title="모아"
      step={2}
      motion={reply === null ? 'b-roll' : undefined}
      showWall
    >
      <div className={`meet-moa ${reply === null ? '' : 'meet-moa--promise'}`}>
        <div className="meet-moa__talk" role="log">
          {reply !== null && (
            <p className="meet-moa__bubble meet-moa__bubble--mine">{reply}</p>
          )}
          {lines.map((line) => (
            <p key={line} className="meet-moa__bubble">
              {line}
            </p>
          ))}
        </div>
        <p className="meet-moa__question">뭐라고 대답할까?</p>
        {/* 답이 바뀌면 새로 그려서 나타나는 움직임을 다시 튼다 */}
        <div key={reply} className="meet-moa__answers">
          {answers.map((answer) => (
            <Button
              key={answer}
              className="meet-moa__answer"
              onClick={() => choose(answer)}
            >
              {answer}
            </Button>
          ))}
        </div>
      </div>
    </RoomScreen>
  )
}

export default MeetMoaPage
