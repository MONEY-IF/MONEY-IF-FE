// 개발용 미리보기 (pnpm dev 후 /examples/meet-moa-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 바깥 화면은 설명과 휴대폰 크기의 안쪽 화면(iframe, 주소 뒤 ?phone)만 놓는다.
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import MeetMoaPage from '../src/pages/meet-moa/MeetMoaPage'

const DONE = '대화 끝. 저축 목표 화면으로 이동'

function Outside() {
  const [turn, setTurn] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const listen = ({ data, origin }: MessageEvent) => {
      if (origin === location.origin && data === DONE) setDone(true)
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [])

  return (
    <div className="preview">
      <section>
        <h1>모아 만나기</h1>
        <p>답을 고르면 모아가 이어서 말해요.</p>
        <button
          type="button"
          onClick={() => {
            setDone(false)
            setTurn(turn + 1)
          }}
        >
          처음부터 다시 보기
        </button>
        <output>{done ? DONE : '대화하는 중'}</output>
      </section>
      <iframe key={turn} title="휴대폰 화면" src="?phone" />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {new URLSearchParams(location.search).has('phone') ? (
      <MeetMoaPage onDone={() => parent.postMessage(DONE, location.origin)} />
    ) : (
      <Outside />
    )}
  </StrictMode>,
)
