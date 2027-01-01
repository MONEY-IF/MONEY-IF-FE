import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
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

/** 아래에 뜨는 토스트가 차지하는 높이(px). 창이 여기까지 내려오면 버튼을 가린다 */
const BOTTOM_SPACE = 110

/**
 * 열려 있는 창에 맞춰 토스트 자리를 고른다. 창이 없으면 undefined.
 * 아래에서 올라온 창은 버튼을 가리지 않게 위쪽, 가운데 팝업은 그 아래에 띄운다.
 */
function placeByDialog() {
  const dialog = Array.from(document.querySelectorAll('dialog[open]')).at(-1)
  if (!dialog) return
  const { bottom } = dialog.getBoundingClientRect()
  return bottom > window.innerHeight - BOTTOM_SPACE
    ? 'over-sheet'
    : 'over-popup'
}

/** 토스트를 띄우는 자리. 앱에 한 번만 둔다 */
export default function Toaster({ navHidden = false }: ToasterProps) {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts)
  const current = toasts[0]

  return (
    // 화면 읽기 프로그램이 새로 나온 토스트 문구를 읽어준다
    <div role="status" aria-live="polite" aria-atomic="true">
      {/* key가 바뀌면 새 토스트로 보고 처음부터 다시 그린다 */}
      {current && (
        <Toast key={current.id} item={current} navHidden={navHidden} />
      )}
    </div>
  )
}

function Toast({ item, navHidden }: { item: ToastItem; navHidden: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)
  // 실패하면 창이 열린 채로 남아서 창에 맞춰 띄우고, 성공하면 창이 닫히는 중이라
  // 원래 자리에 띄운다. 뜬 뒤에는 자리를 옮기지 않는다
  const [dialogPlace] = useState(() =>
    item.kind === 'fail' ? placeByDialog() : undefined,
  )

  // showModal로 연 창은 z-index와 상관없이 맨 위에 있어서, 토스트도 같은 층에 올려야 보인다
  useLayoutEffect(() => {
    ref.current?.showPopover?.()
  }, [])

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

  const place = dialogPlace ?? (navHidden ? 'no-nav' : 'default')
  const className = `toast toast--${item.kind}${leaving ? ' toast--leaving' : ''}`
  return (
    <div ref={ref} popover="manual" className={`toaster toaster--${place}`}>
      <p className={className}>
        <span className="toast__icon">
          <img src={ICONS[item.kind]} alt="" />
        </span>
        <span className="toast__message">{item.message}</span>
      </p>
    </div>
  )
}
