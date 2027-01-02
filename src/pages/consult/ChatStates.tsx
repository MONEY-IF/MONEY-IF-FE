import Bubble from './Bubble'
import './ChatStates.css'

type ResumeLineProps = { hidden?: boolean; onRestart: () => void }

/** 30분 안에 다시 왔을 때 대화 맨 위에 두는 줄 */
export function ResumeLine({ hidden, onRestart }: ResumeLineProps) {
  return (
    <div className="consult-resume" hidden={hidden}>
      이전에 진행하던 상담이야
      <button type="button" onClick={onRestart}>
        새로 물어볼래
      </button>
    </div>
  )
}

/** 모아가 답을 쓰는 중 */
export function Thinking() {
  return (
    <div role="status" className="consult-thinking">
      <Bubble>
        생각하고 있어
        <span className="consult-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </Bubble>
    </div>
  )
}

type DayChangedProps = {
  /** 바뀐 날짜. '11월 13일' */
  day: string
}

/** 상담하다가 밤 12시가 지났을 때. 오늘 산다고 한 날도 화면에서 같이 바꿔야 한다 */
export function DayChanged({ day }: DayChangedProps) {
  return (
    <div role="status" className="consult-day">
      <p>{day}</p>
      <Bubble>날짜가 바뀌었어. 오늘 날짜로 변경할게!</Bubble>
    </div>
  )
}
