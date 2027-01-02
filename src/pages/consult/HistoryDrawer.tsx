import { useEffect, useRef, useState } from 'react'
import HistoryList from './HistoryList'
import type { PastChat } from './historyMock'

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

        <HistoryList
          chats={chats}
          current={current}
          onPick={(chat) => {
            onPick(chat)
            close()
          }}
        />
      </div>
    </dialog>
  )
}
