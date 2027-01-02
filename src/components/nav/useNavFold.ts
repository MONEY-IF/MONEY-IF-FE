import { useEffect, useState } from 'react'

/** 이보다 좁은 PC 창에서는 처음에 메뉴를 접어 둔다 */
const WIDE = '(min-width: 1280px)'

// 넓은 창과 좁은 창에서 고른 것을 따로 기억한다
const storageKey = (wide: boolean) =>
  `moneyif:nav-folded-${wide ? 'wide' : 'narrow'}`

// 저장을 막아둔 브라우저에서는 오류가 난다. 그때는 화면을 옮기면 처음 모양으로 돌아간다
function readFolded(wide: boolean) {
  try {
    const saved = localStorage.getItem(storageKey(wide))
    return saved === null ? !wide : saved === '1'
  } catch {
    return !wide
  }
}

/** PC 왼쪽 메뉴를 접었는지. 화면을 옮겨 다녀도 그대로다 */
export function useNavFold() {
  const [wide, setWide] = useState(() => matchMedia(WIDE).matches)
  const [folded, setFolded] = useState(() => readFolded(wide))

  useEffect(() => {
    const query = matchMedia(WIDE)
    const onChange = () => {
      setWide(query.matches)
      setFolded(readFolded(query.matches))
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return {
    folded,
    toggle: () => {
      try {
        localStorage.setItem(storageKey(wide), folded ? '0' : '1')
      } catch {
        // 기억하지 못해도 접고 펼 수는 있다
      }
      setFolded(!folded)
    },
  }
}
