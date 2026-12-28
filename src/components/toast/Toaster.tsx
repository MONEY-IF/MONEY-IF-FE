import { useEffect, useState, useSyncExternalStore } from 'react'
import acorn from '../../assets/toast/acorn.svg'
import check from '../../assets/toast/check.svg'
import fail from '../../assets/toast/fail.svg'
import {
  getToasts,
  removeToast,
  subscribeToasts,
  type ToastItem,
  type ToastKind,
} from './toast'
import './Toaster.css'

/** 사라지는 움직임 시간(ms). Toaster.css의 toast-out과 맞춘다 */
const EXIT_MS = 200

const ICONS: Record<ToastKind, string> = {
  reward: acorn,
  done: check,
  fail,
}

type ToasterProps = {
  /** 하단 메뉴가 없는 화면이면 true. 토스트를 메뉴 위가 아니라 화면 아래에 띄운다 */
  navHidden?: boolean
}

/** 토스트를 띄우는 자리. 앱에 한 번만 둔다 */
export default function Toaster({ navHidden = false }: ToasterProps) {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts)
  const current = toasts[0]

  return (
    // 화면 읽기 프로그램이 새로 나온 토스트 문구를 읽어준다
    <div
      className={navHidden ? 'toaster toaster--no-nav' : 'toaster'}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {/* key가 바뀌면 새 토스트로 보고 처음부터 다시 그린다 */}
      {current && <Toast key={current.id} item={current} />}
    </div>
  )
}

function Toast({ item }: { item: ToastItem }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    // 정해진 시간이 지나면 사라지는 움직임을 시작하고, 끝나면 줄에서 뺀다
    const hide = setTimeout(() => setLeaving(true), item.duration)
    const remove = setTimeout(
      () => removeToast(item.id),
      item.duration + EXIT_MS,
    )
    return () => {
      clearTimeout(hide)
      clearTimeout(remove)
    }
  }, [item])

  const className = `toast toast--${item.kind}${leaving ? ' toast--leaving' : ''}`
  return (
    <p className={className}>
      <span className="toast__icon">
        <img src={ICONS[item.kind]} alt="" />
      </span>
      <span className="toast__message">{item.message}</span>
    </p>
  )
}
