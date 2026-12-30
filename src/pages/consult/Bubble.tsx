import type { ReactNode } from 'react'

type BubbleProps = {
  /** 내가 한 말이면 true. 오른쪽 주황 말풍선 */
  mine?: boolean
  children: ReactNode
}

/** 대화 말풍선 */
export default function Bubble({ mine = false, children }: BubbleProps) {
  return (
    <p
      className={
        mine ? 'consult-bubble consult-bubble--mine' : 'consult-bubble'
      }
    >
      {children}
    </p>
  )
}
