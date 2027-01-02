import { useSyncExternalStore } from 'react'

const WIDE = '(min-width: 1024px)'

function subscribe(onChange: () => void) {
  const query = matchMedia(WIDE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** PC 배치를 쓰는 넓은 창인지. 모양만 다르면 CSS로 하고, 그릴 것이 아예 다를 때만 쓴다 */
export function useWide() {
  return useSyncExternalStore(subscribe, () => matchMedia(WIDE).matches)
}
