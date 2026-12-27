// 개발용 토스트 미리보기 (pnpm dev 후 /examples/toast-preview.html). 실제 앱 화면에는 들어가지 않는다.
import { StrictMode, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import Toaster from '../src/components/toast/Toaster'
import { toast } from '../src/components/toast/toast'

// 하단 메뉴 자리 표시. 메뉴(#9)가 병합되기 전이라 같은 크기의 회색 칸으로 대신한다
const navStyle = `
  .preview-nav {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 10;
    height: calc(90px + env(safe-area-inset-bottom, 0px));
    background: #e6e6e6; border-top: 1px dashed #999;
    display: flex; align-items: center; justify-content: center;
    color: #666; font-size: 13px;
  }
  .preview-main { padding: 16px 16px 120px; font-family: sans-serif; }
  @media (min-width: 1024px) {
    .preview-nav {
      top: 0; right: auto; width: 240px; height: auto;
      border-top: 0; border-right: 1px dashed #999;
    }
    .preview-main { padding-left: 256px; }
  }
`

const rowStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  marginBottom: 12,
}

function ToastPreview() {
  const [navHidden, setNavHidden] = useState(false)

  return (
    <>
      <style>{navStyle}</style>
      <main className="preview-main">
        <h1 style={{ margin: '0 0 8px' }}>토스트 미리보기</h1>
        <p>
          버튼을 누르면 토스트가 보입니다. 보상·완료는 2초, 실패는 4초입니다.
          화면 폭 1024px부터 PC 배치입니다.
        </p>
        <div style={rowStyle}>
          <button onClick={() => toast.reward(20, '이번 주 첫 저축')}>
            보상
          </button>
          <button onClick={() => toast.done('기록을 지웠어')}>완료</button>
          <button onClick={() => toast.fail('저장을 못 했어. 다시 해볼까?')}>
            실패
          </button>
        </div>
        <div style={rowStyle}>
          <button
            onClick={() => {
              toast.reward(20, '이번 주 첫 저축')
              toast.done('예정지출을 지웠어')
              toast.fail('지금은 살 수 없어. 다시 해볼까?')
            }}
          >
            3개 연달아
          </button>
          <button
            onClick={() =>
              toast.done(
                '아주 긴 문구가 들어와도 화면 밖으로 넘치지 않고 줄이 바뀌는지 확인하는 토스트예요',
              )
            }
          >
            긴 문구
          </button>
          <button onClick={() => toast.done('5초 토스트', { duration: 5000 })}>
            5초
          </button>
          <button onClick={() => setNavHidden((v) => !v)}>
            메뉴 {navHidden ? '보이기' : '숨기기'}
          </button>
        </div>
      </main>
      {!navHidden && <div className="preview-nav">메뉴 자리</div>}
      <Toaster navHidden={navHidden} />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastPreview />
  </StrictMode>,
)
