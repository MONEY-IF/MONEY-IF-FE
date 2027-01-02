import { createContext } from 'react'

/** PC에서 카드와 버튼을 넣는 옆 칸. 휴대폰은 null, 지난 단계처럼 넣을 칸이 없으면 slot이 null */
export const SideContext = createContext<{ slot: HTMLElement | null } | null>(
  null,
)
