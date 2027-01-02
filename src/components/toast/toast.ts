/*
 * 토스트 대기열. 어느 화면에서든 toast.done('기록을 지웠어')처럼 한 줄로 띄운다.
 * 띄운 토스트는 여기 줄을 서고, <Toaster />가 맨 앞의 것부터 하나씩 보여준다.
 * 기준: 노션 COM-02 토스트, 정책 9-05, Figma 화면설계서 0-1
 */

/** 보상(도토리), 완료, 실패 */
export type ToastKind = 'reward' | 'done' | 'fail'

export type ToastItem = {
  id: number
  kind: ToastKind
  message: string
  /** 보이는 시간(ms) */
  duration: number
}

export type ToastOptions = {
  /** 보이는 시간(ms). 기본값은 TOAST_DURATION */
  duration?: number
}

/**
 * 종류별 기본으로 보이는 시간(ms). 노션 COM-02, PM 결정 (12/27)
 * 실패는 이유를 읽고 다시 눌러야 해서 더 길게 둔다.
 */
export const TOAST_DURATION: Record<ToastKind, number> = {
  reward: 2000,
  done: 2000,
  fail: 4000,
}

let queue: readonly ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function push(kind: ToastKind, message: string, options?: ToastOptions) {
  const item: ToastItem = {
    id: nextId++,
    kind,
    message,
    duration: options?.duration ?? TOAST_DURATION[kind],
  }
  queue = [...queue, item]
  emit()
  return item.id
}

export const toast = {
  /**
   * 보상 토스트. 「도토리 +개수 · 이유」 형태로 만든다. 예: toast.reward(20, '목표 25% 달성')
   * 개수는 서버가 준 숫자를 그대로 넣는다. 0개면 띄우지 않는다 (PM 결정 12/30)
   */
  reward(count: number, reason: string, options?: ToastOptions) {
    if (count <= 0) return
    push(
      'reward',
      `도토리 +${count.toLocaleString('ko-KR')} · ${reason}`,
      options,
    )
  },
  /** 완료 토스트. 예: toast.done('기록을 지웠어') */
  done(message: string, options?: ToastOptions) {
    push('done', message, options)
  },
  /** 실패 토스트. 예: toast.fail('저장을 못 했어. 다시 해볼까?') */
  fail(message: string, options?: ToastOptions) {
    return push('fail', message, options)
  },
}

// 아래는 <Toaster />가 쓰는 함수다. 화면에서는 위의 toast만 쓰면 된다.

export function subscribeToasts(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getToasts() {
  return queue
}

export function removeToast(id: number) {
  queue = queue.filter((item) => item.id !== id)
  emit()
}
