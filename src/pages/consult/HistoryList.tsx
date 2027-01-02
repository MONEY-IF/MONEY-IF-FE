import Chevron from './Chevron'
import { TODAY } from './consultMock'
import { daysBetween } from './dates'
import { RESULTS } from './decisionMock'
import { formatWon } from './formatWon'
import { lastDayOf, type PastChat } from './historyMock'
import { LEVELS } from './levels'
import { moaImage } from './moaImages'

type HistoryListProps = {
  /** 불러오는 중이면 null */
  chats: PastChat[] | null
  /** 지금 보고 있는 대화 */
  current?: number
  onPick: (chat: PastChat) => void
}

/** 이전 대화 목록. 휴대폰은 서랍(HistoryDrawer), PC는 옆 칸(HistoryPanel)에 넣는다 */
export default function HistoryList({
  chats,
  current,
  onPick,
}: HistoryListProps) {
  return (
    <>
      {!chats && (
        <ul
          className="consult-history__list"
          role="status"
          aria-label="이전 대화를 불러오는 중"
        >
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="consult-history__bones">
              <i />
              <i />
              <i />
              <i />
              <i />
            </li>
          ))}
        </ul>
      )}

      {chats?.length === 0 && (
        <div className="consult-history__empty">
          <img src={moaImage('header')} alt="" />
          <strong>아직 나눈 대화가 없어</strong>
          <p>사고 싶은 게 생기면 물어봐!</p>
        </div>
      )}

      {!!chats?.length && (
        <ul className="consult-history__list">
          {chats.map((chat) => {
            const { item, amount, date, level } = chat.verdict
            return (
              <li key={chat.id}>
                <button
                  type="button"
                  aria-current={chat.id === current || undefined}
                  onClick={() => onPick(chat)}
                >
                  <span>
                    {item}
                    <strong>{formatWon(amount)}</strong>
                    <small>
                      {date.replaceAll('-', '/')}
                      {date === TODAY && ' · 오늘'}
                      {daysBetween(TODAY, lastDayOf(chat)) === 1 &&
                        ' · 내일 사라져'}
                    </small>
                  </span>
                  <span>
                    <b data-level={level}>{LEVELS[level].name}</b>
                    {RESULTS[chat.decision] || RESULTS.skip}
                  </span>
                  <Chevron />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
