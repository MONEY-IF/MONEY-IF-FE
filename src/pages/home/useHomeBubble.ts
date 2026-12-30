import { useEffect, useState } from 'react'

/** 말풍선 하나가 떠 있는 시간 */
const SHOW_MS = 3000

/**
 * 모아의 말과 소비 상담 안내를 번갈아 보여준다. 둘이 동시에 뜨지 않는다.
 * canConsult가 false(오늘 판정을 다 씀)면 안내 없이 모아의 말만 한 번 보여주고 사라진다.
 * paused가 true(위에 다른 안내가 떠 있음)면 모아의 말만 보여주고 기다린다.
 */
export function useHomeBubble(canConsult: boolean, paused = false) {
  const [turn, setTurn] = useState<'moa' | 'hint'>('moa')
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (paused) return
    // 안내를 누르려는 중이거나, 안내가 없어서 더 보여줄 게 없으면 멈춘다
    if (turn === 'hint' && (held || !canConsult)) return
    const timer = setTimeout(
      () => setTurn(turn === 'moa' ? 'hint' : 'moa'),
      SHOW_MS,
    )
    return () => clearTimeout(timer)
  }, [turn, held, canConsult, paused])

  return {
    showMoa: paused || turn === 'moa',
    showHint: !paused && turn === 'hint' && canConsult,
    /** 안내 말풍선을 감싼 칸에 넣는다. 누르려는 동안 사라지지 않게 잡아둔다 */
    holdProps: {
      onPointerEnter: () => setHeld(true),
      onPointerLeave: () => setHeld(false),
      onFocus: () => setHeld(true),
      onBlur: () => setHeld(false),
    },
  }
}
