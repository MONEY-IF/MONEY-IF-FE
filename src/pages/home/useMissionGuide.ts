import { useState } from 'react'
import type { StartGuide } from './homeMock'

/** 봤다는 기록은 이 기기에만 남는다. 할 일을 하나 끝내면 문구가 바뀌어서 따로 기억한다 */
const seenKey = (doneCount: number) => `moneyif:mission-guide-seen-${doneCount}`

// 저장을 막아둔 브라우저에서는 오류가 난다. 그때는 홈을 새로 열 때마다 안내가 나온다
function wasSeen(doneCount: number) {
  try {
    return localStorage.getItem(seenKey(doneCount)) !== null
  } catch {
    return false
  }
}

function saveSeen(doneCount: number) {
  try {
    localStorage.setItem(seenKey(doneCount), '1')
  } catch {
    // 기록하지 못해도 안내는 닫힌다
  }
}

/** 미션 안내를 보여줄지 정한다. 처음 왔을 때 한 번, 하나를 끝낸 뒤에 한 번 나온다 */
export function useMissionGuide(startGuide: StartGuide | null) {
  const [closedAt, setClosedAt] = useState<number>()
  const doneCount = startGuide
    ? Number(startGuide.recorded) + Number(startGuide.consulted)
    : 0

  // PC는 미션이 왼쪽 메뉴에 있어서 이 안내를 쓰지 않는다
  const isOpen =
    startGuide !== null &&
    closedAt !== doneCount &&
    !wasSeen(doneCount) &&
    !matchMedia('(min-width: 1024px)').matches

  return {
    isOpen,
    doneCount,
    close: () => {
      saveSeen(doneCount)
      setClosedAt(doneCount)
    },
  }
}
