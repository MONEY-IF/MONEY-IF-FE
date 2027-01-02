import type { PointerEvent } from 'react'

const SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)'

/**
 * 시트 윗부분을 잡고 끄는 동작. 시트의 onPointerDown에서 부른다.
 * 아래로 충분히 끌면 close를 부르고, 아니면 튕기며 제자리로 돌아온다. 위로는 고무줄처럼 조금만 늘어난다.
 * close가 없으면 끌 수는 있지만 닫히지 않는다.
 */
export function dragSheet(
  e: PointerEvent<HTMLElement>,
  handle: string,
  close?: () => void,
) {
  const target = e.target as Element
  const sheet = target.closest('dialog')
  // PC에서는 가운데 팝업이라 끌지 않는다
  if (!sheet || !e.isPrimary || e.button || innerWidth >= 1024) return
  if (!target.closest(handle) || target.closest('button')) return

  const { pointerId, clientY: startY, timeStamp: startTime } = e
  const listening = new AbortController()
  const { signal } = listening
  let moved = 0
  let dragging = false

  const move = (e: globalThis.PointerEvent) => {
    if (e.pointerId !== pointerId) return
    moved = e.clientY - startY
    if (!dragging && Math.abs(moved) < 6) return
    dragging = true
    sheet.dataset.drag = ''
    const y = moved > 0 ? moved : Math.round(-44 * (1 - 1 / (1 - moved / 90)))
    sheet.style.translate = `0 ${y}px`
  }

  const end = (e: globalThis.PointerEvent) => {
    if (e.pointerId !== pointerId) return
    listening.abort()
    if (!dragging) return
    // 끌고 나서 이어지는 클릭이 바깥 누르기로 처리되지 않게 한 번 막는다
    const stop = (e: MouseEvent) => e.stopPropagation()
    addEventListener('click', stop, { capture: true, once: true })
    setTimeout(() => removeEventListener('click', stop, true))

    const fast = moved > 40 && moved / (e.timeStamp - startTime) > 0.6
    if (close && e.type === 'pointerup' && (moved > 120 || fast)) {
      // 끌어내린 자리에서 이어서 내려간다
      close()
      return
    }
    const from = sheet.style.translate
    sheet.style.translate = ''
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    sheet
      .animate(
        { translate: [from, '0 0'] },
        { duration: calm ? 0 : 420, easing: SPRING },
      )
      .finished.then(() => delete sheet.dataset.drag)
  }

  addEventListener('pointermove', move, { signal })
  addEventListener('pointerup', end, { signal })
  addEventListener('pointercancel', end, { signal })
}
