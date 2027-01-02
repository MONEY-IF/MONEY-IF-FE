import moon from '../../assets/consult/moon.svg'
import acorn from '../../assets/home/acorn.svg'
import consult from '../../assets/nav/consult.svg'
import Button from '../../components/common/Button'
import HistoryList from './HistoryList'
import type { PastChat } from './historyMock'
import { moaImage } from './moaImages'
import { MAX_A_DAY, today } from './todayMock'

/** 오늘 더 물어볼 수 있는 횟수마다 쓰는 말 */
const LEFT = [
  '오늘은 세 번 다 물어봤어',
  '오늘 한 번 물어볼 수 있어',
  '오늘 두 번 물어볼 수 있어',
  '오늘 세 번 물어볼 수 있어',
]

type HistoryPanelProps = {
  /** 불러오는 중이면 null */
  chats: PastChat[] | null
  /** 지금 보고 있는 대화 */
  current?: number
  onPick: (chat: PastChat) => void
  /** 이전 대화를 보다가 돌아간다 */
  onBack: () => void
}

/** PC 옆 칸의 이전 대화. 오늘 남은 횟수도 같이 보여준다 */
export default function HistoryPanel({
  chats,
  current,
  onPick,
  onBack,
}: HistoryPanelProps) {
  const left = Math.max(0, MAX_A_DAY - today.length)
  const face = moaImage('profile')

  return (
    <aside className="consult-side" aria-labelledby="consult-side-title">
      <h2 id="consult-side-title" className="consult-sheet__tag">
        이전 대화
      </h2>
      <div className="consult-side__body">
        <p className="consult-side__note">
          대화 내역은 상담일로부터 7일간 보관돼
        </p>
        <HistoryList chats={chats} current={current} onPick={onPick} />

        <section className="consult-left" data-loading={!chats || undefined}>
          <h3>{LEFT[left]}</h3>
          {Array.from({ length: MAX_A_DAY }, (_, i) => (
            <i key={i} data-used={i >= left || undefined}>
              <img src={consult} alt="" />
            </i>
          ))}
          <strong data-none={!left || undefined}>{left}번</strong>
        </section>

        {current !== undefined ? (
          <Button
            fullWidth
            className="consult-bottom"
            onClick={(e) => {
              // 버튼이 사라지므로 보던 대화로 초점을 옮긴다
              e.currentTarget
                .closest('aside')
                ?.querySelector<HTMLElement>('[aria-current]')
                ?.focus()
              onBack()
            }}
          >
            소비 상담으로 돌아가기
          </Button>
        ) : left === 0 ? (
          <p className="consult-side__line" data-locked>
            <img src={moon} alt="" />
            다시 물어볼 수 있는 때<b>밤 12시부터</b>
          </p>
        ) : (
          left === MAX_A_DAY && (
            <p
              className="consult-side__line"
              data-loading={!chats || undefined}
            >
              <img src={acorn} alt="" />
              <span>오늘 첫 상담을 하면</span>
              <b>도토리 +10</b>
            </p>
          )
        )}

        {current === undefined && chats?.length === 0 && (
          <div className="consult-side__say">
            <span>{face && <img src={face} alt="" />}</span>
            <p>
              사라, 마라 하지 않아
              <br />
              계산만 보여 줄게
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}
