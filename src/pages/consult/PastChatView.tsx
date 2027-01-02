import Button from '../../components/common/Button'
import Bubble from './Bubble'
import { monthDay } from './dates'
import { lastDayOf, type PastChat } from './historyMock'
import ResultStep from './ResultStep'

type PastChatViewProps = {
  chat: PastChat
  /** [다른 대화 보기]를 눌렀을 때 */
  onOpenList: () => void
}

/** 3-15 이전 대화 다시 보기. 판정 그래프와 계산 내역만 열 수 있다 */
export default function PastChatView({ chat, onOpenList }: PastChatViewProps) {
  return (
    <div className="consult-past">
      <p className="consult-past__until">
        {monthDay(lastDayOf(chat))}까지 볼 수 있어
      </p>
      <Bubble mine>{chat.question}</Bubble>
      <ResultStep verdict={chat.verdict} past />
      <Button fullWidth className="consult-bottom" onClick={onOpenList}>
        다른 대화 보기
      </Button>
    </div>
  )
}
