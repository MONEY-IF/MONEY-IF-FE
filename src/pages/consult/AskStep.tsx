import { useContext } from 'react'
import Bubble from './Bubble'
import Composer from './Composer'
import Examples from './Examples'
import { Guide } from './FirstGuide'
import HistoryButton from './HistoryButton'
import { SideContext } from './sideContext'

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
      {intro && <Guide now={0} />}
      <Bubble>사고 싶은 게 생겼어?</Bubble>
      <Bubble>뭔지, 얼마인지 말해 줘!</Bubble>

      {/* 첫 판정 PC는 예시도 옆 칸에 있다 */}
      {!(intro && side) && <Examples intro={intro} onAsk={onAsk} />}

      {/* 첫 판정에는 이전 대화가 없다. PC는 이전 대화가 옆 칸에, 입력창이 채팅방 아래에 늘 있다 */}
      {!intro && !side && <HistoryButton onClick={onOpenHistory} />}
      {!side && (
        <Composer placeholder="뭔지, 얼마인지 적어 줘" onSend={onAsk} />
      )}
    </>
  )
}
