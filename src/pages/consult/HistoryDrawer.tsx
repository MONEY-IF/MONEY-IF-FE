import { useEffect, useRef, useState } from 'react'
import Chevron from './Chevron'
import { TODAY } from './consultMock'
import { daysBetween } from './dates'
import { formatWon } from './formatWon'
import { lastDayOf, type PastChat } from './historyMock'
import { LEVELS } from './levels'
import { moaImage } from './moaImages'

type HistoryDrawerProps = {
  /** 불러오는 중이면 null */
  chats: PastChat[] | null
  /** 지금 보고 있는 대화 */
  current?: number
  onPick: (chat: PastChat) => void
  onClose: () => void
}

/** 3-15 이전 대화 목록. 오른쪽에서 밀려 나온다 */
export default function HistoryDrawer({
  chats,
  current,
  onPick,
  onClose,
}: HistoryDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)
  // 밀려 나간 다음에 진짜로 닫는다
  const [closing, setClosing] = useState(false)
  const close = () => setClosing(true)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
    // 열리자마자 닫기 버튼에 테두리가 생기지 않게 제목부터 읽게 한다
    ref.current?.querySelector('h2')?.focus()
  }, [])

  return (
    <dialog
      ref={ref}
      className="consult-history"
      aria-labelledby="consult-history-title"
      data-closing={closing || undefined}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onAnimationEnd={(e) => {
        if (closing && e.target === ref.current && !e.pseudoElement)
          ref.current.close()
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="consult-history__panel">
        <header>
          <h2 id="consult-history-title" tabIndex={-1}>
            이전 대화
          </h2>
          <p>대화 내역은 상담일로부터 7일간 보관돼</p>
          <button type="button" aria-label="닫기" onClick={close}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path
                d="M1.5 1.5L13.5 13.5M13.5 1.5L1.5 13.5"
                stroke="#8b6a55"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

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
                    onClick={() => {
                      onPick(chat)
                      close()
                    }}
                  >
                    <span>
                      {item}
                      <strong>{formatWon(amount)}</strong>
                      <small>
                        {date.replaceAll('-', '/')}
                        {daysBetween(TODAY, lastDayOf(chat)) === 1 &&
                          ' · 내일 사라져'}
                      </small>
                    </span>
                    <span>
                      <b data-level={level}>{LEVELS[level].name}</b>
                      {chat.decision === 'buy' ? '샀어' : '안 샀어'}
                    </span>
                    <Chevron />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </dialog>
  )
}
