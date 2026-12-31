// 개발용 토스트 미리보기 (pnpm dev 후 /examples/toast-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 바깥 화면은 버튼만 두고, 토스트는 안쪽 화면(iframe, 주소 뒤 ?screen)의 홈 위에 띄운다.
// 안쪽 화면의 너비가 휴대폰 크기라서 PC 브라우저에서도 모바일 모양으로 보인다.
import { StrictMode, useEffect, useReducer, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Toaster from '../src/components/toast/Toaster'
import { toast } from '../src/components/toast/toast'
import '../src/index.css'
import HomePage from '../src/pages/home/HomePage'
import { mockHome } from '../src/pages/home/homeMock'

const ACTIONS = {
  보상: () => toast.reward(20, '목표 25% 달성'),
  완료: () => toast.done('기록을 지웠어'),
  실패: () => toast.fail('저장을 못 했어. 다시 해볼까?'),
  '3개 연달아': () => {
    toast.reward(20, '목표 25% 달성')
    toast.done('예정지출을 지웠어')
    toast.fail('지금은 살 수 없어. 다시 해볼까?')
  },
  '긴 문구': () =>
    toast.done(
      '아주 긴 문구가 들어와도 화면 밖으로 넘치지 않고 줄이 바뀌는지 확인하는 토스트예요',
    ),
  '도토리 0개': () => toast.reward(0, '목표 25% 달성'),
  '10초 동안': () => toast.reward(20, '목표 25% 달성', { duration: 10_000 }),
}

type Action = keyof typeof ACTIONS

const SIZES = [
  ['휴대폰', 390, 844],
  ['작은 휴대폰', 320, 640],
  ['PC', 1440, 800],
] as const

/** 안쪽: 토스트가 뜨는 화면 */
function ToastScreen() {
  const navHidden = location.search.includes('nohome')
  const dialog = useRef<HTMLDialogElement>(null)
  const kind = new URLSearchParams(location.search).get('dialog')

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  useEffect(() => {
    const run = (e: MessageEvent<Action>) => {
      if (e.origin === location.origin) ACTIONS[e.data]?.()
    }
    window.addEventListener('message', run)
    return () => window.removeEventListener('message', run)
  }, [])

  return (
    <>
      {/* 시안처럼 상담 안내 말풍선이 없는 홈 */}
      {!navHidden && (
        <HomePage data={{ ...mockHome, canConsult: false }} onOpen={() => {}} />
      )}
      {/* 공통 팝업(#26)이 병합되기 전까지 쓰는 가짜 창 */}
      {kind && (
        <dialog ref={dialog} className={`fake-dialog fake-dialog--${kind}`}>
          <h2>{kind === 'sheet' ? '저축 기록하기' : '이 소파를 살까?'}</h2>
          <button onClick={() => dialog.current?.close()}>창 닫기</button>
        </dialog>
      )}
      <Toaster navHidden={navHidden} />
    </>
  )
}

/**
 * 안쪽 화면이 버튼 옆에 한눈에 들어오는 크기.
 * 휴대폰은 줄이면 글자가 뭉개져서 높이만 창에 맞추고, PC는 너비가 넘쳐서 통째로 줄인다.
 */
function fitScreen(width: number, height: number) {
  const maxHeight = window.innerHeight - 48
  if (width < 1024)
    return { frameHeight: Math.min(height, maxHeight), scale: 1 }
  const scale = Math.min(
    1,
    (window.innerWidth - 380) / width,
    maxHeight / height,
  )
  return { frameHeight: height, scale }
}

/** 바깥: 토스트를 띄우는 버튼 */
function Controls() {
  const frame = useRef<HTMLIFrameElement>(null)
  const [size, setSize] = useState(0)
  const [navHidden, setNavHidden] = useState(false)
  const [dialog, setDialog] = useState('')
  const [, width, height] = SIZES[size]
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  const { frameHeight, scale } = fitScreen(width, height)

  useEffect(() => {
    window.addEventListener('resize', redraw)
    return () => window.removeEventListener('resize', redraw)
  }, [])

  return (
    <main className="preview">
      <div className="preview__panel">
        <h1>토스트 미리보기</h1>
        <p>
          버튼을 누르고 오른쪽 화면을 보세요. 창이 열려 있으면 실패 토스트의
          자리가 바뀌어요.
        </p>
        <div>
          {(Object.keys(ACTIONS) as Action[]).map((name) => (
            <button
              key={name}
              onClick={() =>
                frame.current?.contentWindow?.postMessage(name, location.origin)
              }
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          화면 크기{' '}
          <select
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          >
            {SIZES.map(([label, w], i) => (
              <option key={label} value={i}>
                {label} ({w})
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={navHidden}
            onChange={() => setNavHidden(!navHidden)}
          />{' '}
          메뉴 없는 화면
        </label>
        <label>
          열린 창{' '}
          <select value={dialog} onChange={(e) => setDialog(e.target.value)}>
            <option value="">없음</option>
            <option value="sheet">아래에서 올라온 창</option>
            <option value="popup">가운데 팝업</option>
          </select>
        </label>
      </div>
      <div style={{ width: width * scale, height: frameHeight * scale }}>
        <iframe
          ref={frame}
          title="토스트가 뜨는 화면"
          src={`?screen${navHidden ? '&nohome' : ''}${dialog && `&dialog=${dialog}`}`}
          width={width}
          height={frameHeight}
          style={{ transform: `scale(${scale})` }}
        />
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.search.includes('screen') ? <ToastScreen /> : <Controls />}
  </StrictMode>,
)
