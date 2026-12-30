// 개발용 미리보기 (pnpm dev 후 /examples/terms-preview.html). 실제 앱 화면에는 들어가지 않는다.
// 바깥 화면은 설명과 휴대폰 크기의 안쪽 화면(iframe, 주소 뒤 ?phone)만 놓는다.
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/index.css'
import Moa from '../src/components/moa/Moa'
import SpeechBubble from '../src/components/speech-bubble/SpeechBubble'
import TermsForm from '../src/pages/terms/TermsForm'
import UnderAgeDialog from '../src/pages/terms/UnderAgeDialog'

// 방 그림은 저장소에 없다. 파일이 없으면 벽지 색만 보인다
const roomImages = import.meta.glob<string>('../src/assets/room/*.svg', {
  eager: true,
  import: 'default',
})

const ROOM: [name: string, left: number, top: number, width: number][] = [
  ['wall-floor', 0, 0, 390],
  ['rug', 30, 612, 330],
  ['garland', -67, 420, 162],
  ['sofa', 290, 492, 114],
  ['table', 6, 522, 82],
  ['basket', 312, 646, 74],
  ['plant', 20, 652, 50],
]

const tell = (message: string) => parent.postMessage(message, location.origin)

function Phone() {
  const [underAge, setUnderAge] = useState(false)

  return (
    <div className="phone">
      <div className="phone__room">
        {ROOM.map(([name, left, top, width]) => {
          const src = roomImages[`../src/assets/room/${name}.svg`]
          return (
            src && (
              <img key={name} src={src} style={{ left, top, width }} alt="" />
            )
          )
        })}
      </div>
      <div className="phone__moa">
        <Moa stage="baby" />
      </div>
      <div className="phone__talk">
        <SpeechBubble text={'시작하기 전에\n이것만 확인해 줘'} />
      </div>
      <main>
        <h1>약관 동의</h1>
        <TermsForm
          onOpenDetail={(id) => tell(`[보기] ${id} 전문 열기`)}
          onSubmit={({ AGE_14, NOTIFICATION }) => {
            if (AGE_14)
              tell(
                `가입 진행. 알림·이메일 ${NOTIFICATION ? '받음' : '안 받음'}`,
              )
            else setUnderAge(true)
          }}
        />
      </main>
      <UnderAgeDialog
        open={underAge}
        onRestart={() => tell('[처음으로] 첫 소개 화면으로 이동')}
        onClose={() => setUnderAge(false)}
      />
    </div>
  )
}

function Outside() {
  const [message, setMessage] = useState('아직 누른 것이 없어요')

  useEffect(() => {
    const listen = ({ data, origin }: MessageEvent) => {
      if (origin === location.origin && typeof data === 'string')
        setMessage(data)
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [])

  return (
    <div className="preview">
      <section>
        <h1>약관 동의</h1>
        <p>버튼을 누르면 무슨 일이 일어날지 여기에 나와요.</p>
        <output>{message}</output>
      </section>
      <iframe title="휴대폰 화면" src="?phone" />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {new URLSearchParams(location.search).has('phone') ? (
      <Phone />
    ) : (
      <Outside />
    )}
  </StrictMode>,
)
