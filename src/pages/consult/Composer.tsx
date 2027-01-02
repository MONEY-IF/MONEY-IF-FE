import { useState } from 'react'

type ComposerProps =
  | {
      placeholder: string
      onSend: (text: string) => void
      locked?: false
    }
  /** 하루 3번을 다 써서 더 물어볼 수 없다. 모아가 답하는 중이면 waiting */
  | { locked: true | 'waiting'; placeholder?: undefined; onSend?: undefined }

/** 채팅 입력창 */
export default function Composer({
  locked,
  placeholder = locked === 'waiting'
    ? '모아가 답하고 있어'
    : '밤 12시가 지나면 다시 물어볼 수 있어',
  onSend,
}: ComposerProps) {
  const [text, setText] = useState('')
  const question = text.trim()

  return (
    <form
      className="consult-input consult-bottom"
      data-locked={locked}
      onSubmit={(e) => {
        e.preventDefault()
        if (!question) return
        onSend?.(question)
        setText('')
      }}
    >
      <textarea
        rows={1}
        maxLength={200}
        disabled={!!locked}
        aria-label="사고 싶은 것과 금액"
        placeholder={placeholder}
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
  )
}
