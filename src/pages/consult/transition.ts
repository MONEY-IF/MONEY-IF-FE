import { flushSync } from 'react-dom'

/** open 옆에서 열기, back 되돌아가기, sheet 시트 안 화면, close 시트 닫기, card 카드 펼치기 */
export type Motion = 'open' | 'back' | 'sheet' | 'close' | 'card'

let latest: ViewTransition | undefined

/**
 * 화면을 바꿀 때 이전 모습에서 새 모습으로 이어지게 한다. 움직임은 ConsultPage.css의 data-motion에 있다.
 * 지원하지 않는 브라우저에서는 바로 바뀐다. 늦게 바뀌는 화면이면 update가 Promise를 돌려준다.
 * 입력칸을 여는 곳에는 쓰지 않는다. 한 박자 늦게 바뀌어서 아이폰에서 키보드가 안 올라올 수 있다.
 */
export function transition(motion: Motion, update: () => void | Promise<void>) {
  if (!document.startViewTransition) {
    update()
    return
  }
  const root = document.documentElement
  root.dataset.motion = motion
  const current = document.startViewTransition(() => flushSync(update))
  latest = current
  // 빠르게 이어서 누르면 앞의 전환은 건너뛴다. 그때 나는 오류는 무시해도 된다
  current.ready.catch(() => {})
  current.finished.finally(() => {
    if (latest === current) delete root.dataset.motion
  })
}
